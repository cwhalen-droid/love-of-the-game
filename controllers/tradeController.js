const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const executeTrade = (req, res) => {
    const { player1Id, player2Id } = req.body || {};

    if (!Number.isInteger(player1Id) ||
        !Number.isInteger(player2Id) ||
        player1Id <= 0 ||
        player2Id <= 0 ||
        player1Id === player2Id) {
        return res.status(400).json({
            error: 'Two different valid player IDs are required'
        });
    }

    const db = new sqlite3.Database(
        path.join(__dirname, '../database/football.db')
    );

    db.run('BEGIN IMMEDIATE TRANSACTION', (err) => {
        if (err) {
            db.close();
            return res.status(500).json({
                error: 'Unable to start trade'
            });
        }

        const sql = 'SELECT * FROM players WHERE id IN (?, ?)';

        db.all(sql, [player1Id, player2Id], (err, players) => {
            if (err) {
                return cancelTrade(500, 'Database error');
            }

            if (players.length !== 2) {
                return cancelTrade(404, 'Player not found');
            }

            const player1 = players.find(p => p.id === player1Id);
            const player2 = players.find(p => p.id === player2Id);

            if (player1.team === player2.team) {
                return cancelTrade(400, 'Players must be on different teams');
            }

            db.run(
                'UPDATE players SET team = ? WHERE id = ?',
                [player2.team, player1.id],
                (err) => {
                    if (err) {
                        return cancelTrade(500, 'Trade failed');
                    }

                    db.run(
                        'UPDATE players SET team = ? WHERE id = ?',
                        [player1.team, player2.id],
                        (err) => {
                            if (err) {
                                return cancelTrade(500, 'Trade failed');
                            }

                            db.run('COMMIT', (err) => {
                                if (err) {
                                    return cancelTrade(500, 'Trade failed');
                                }

                                db.close();

                                res.status(200).json({
                                    message: 'Trade completed successfully',
                                    player1: player1.name,
                                    player2: player2.name
                                });
                            });
                        }
                    );
                }
            );
        });
    });

    function cancelTrade(status, message) {
        db.run('ROLLBACK', () => {
            db.close();
            res.status(status).json({ error: message });
        });
    }
};

module.exports = { executeTrade };