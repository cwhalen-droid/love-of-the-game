const db = require('../database/db');

const getDepthChart = (req, res) => {
    const team = req.params.team;

    const sql = `
        SELECT depth_charts.unit,
               depth_charts.slot,
               depth_charts.playerId
        FROM depth_charts
        JOIN players ON depth_charts.playerId = players.id
        WHERE depth_charts.team = ?
        AND players.team = ?
    `;

    db.all(sql, [team, team], (err, rows) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        const lineup = {
            offense: {},
            defense: {},
            special: {}
        };

        rows.forEach(row => {
            lineup[row.unit][row.slot] = row.playerId;
        });

        res.status(200).json(lineup);
    });
};

const saveDepthChart = (req, res) => {
    const team = req.params.team;
    const { unit, assignments } = req.body || {};

    if (!['offense', 'defense', 'special'].includes(unit) ||
        !assignments || typeof assignments !== 'object' ||
        Array.isArray(assignments)) {
        return res.status(400).json({
            error: 'Invalid lineup information'
        });
    }

    const slots = {
        offense: ['WR1', 'WR2', 'WR3', 'LT', 'LG', 'C',
            'RG', 'RT', 'TE', 'QB', 'RB'],
        defense: ['DE1', 'DT1', 'DT2', 'DE2', 'LB1',
            'MLB', 'LB2', 'CB1', 'CB2', 'FS', 'SS'],
        special: ['K', 'P', 'LS', 'KR', 'PR']
    };

    const entries = Object.entries(assignments);
    const playerIds = Object.values(assignments);

    if (entries.some(([slot, id]) =>
        !slots[unit].includes(slot) ||
        !Number.isInteger(id) || id <= 0
    ) || new Set(playerIds).size !== playerIds.length) {
        return res.status(400).json({
            error: 'Invalid or duplicate player assignments'
        });
    }

    const sqlite3 = require('sqlite3').verbose();
    const path = require('path');

    const connection = new sqlite3.Database(
        path.join(__dirname, '../database/football.db')
    );

    function cancelSave(status, message) {
        connection.run('ROLLBACK', () => {
            connection.close();
            res.status(status).json({ error: message });
        });
    }

    connection.run('BEGIN IMMEDIATE TRANSACTION', (err) => {
        if (err) {
            connection.close();
            return res.status(500).json({
                error: 'Unable to save lineup'
            });
        }

        connection.all(
            'SELECT id FROM players WHERE team = ?',
            [team],
            (err, players) => {
                if (err) {
                    return cancelSave(500, 'Database error');
                }

                const validIds = players.map(player => player.id);

                if (!playerIds.every(id => validIds.includes(id))) {
                    return cancelSave(400, 'Player is not on this team');
                }

                connection.run(
                    'DELETE FROM depth_charts WHERE team = ? AND unit = ?',
                    [team, unit],
                    (err) => {
                        if (err) {
                            return cancelSave(500, 'Unable to update lineup');
                        }

                        const stmt = connection.prepare(`
                            INSERT INTO depth_charts
                            (team, unit, slot, playerId)
                            VALUES (?, ?, ?, ?)
                        `);

                        let failed = false;

                        entries.forEach(([slot, playerId]) => {
                            stmt.run([team, unit, slot, playerId], (err) => {
                                if (err) {
                                    failed = true;
                                }
                            });
                        });

                        stmt.finalize((err) => {
                            if (err || failed) {
                                return cancelSave(500, 'Unable to save lineup');
                            }

                            connection.run('COMMIT', (err) => {
                                if (err) {
                                    return cancelSave(500, 'Unable to save lineup');
                                }

                                connection.close();

                                res.status(200).json({
                                    message: 'Lineup saved successfully'
                                });
                            });
                        });
                    }
                );
            }
        );
    });
};

module.exports = { getDepthChart, saveDepthChart };