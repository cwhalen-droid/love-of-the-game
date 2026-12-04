const db = require('../database/db');

const createPlayer = (req, res) => {
    const { name, team, position, jerseyNumber, age, height, weight, college } = req.body;

    if (!name || !team || !position) {
        return res.status(400).json({
            error: 'Name, team and position are required'
        });
    }
    if (age != null && (!Number.isInteger(age) || age < 18 || age > 65)) {
        return res.status(400).json({
            error: 'Invalid player age'
        });
    }

    if (weight != null && (!Number.isInteger(weight) || weight <= 0)) {
        return res.status(400).json({
            error: 'Invalid player weight'
        });
    }

    if (jerseyNumber != null && (!Number.isInteger(jerseyNumber) || jerseyNumber < 0 || jerseyNumber > 99)) {
        return res.status(400).json({
            error: 'Invalid jersey number'
        });
    }

    const sql = `INSERT INTO players 
        (name, team, position, jerseyNumber, age, height, weight, college)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

    db.run(sql, [name, team, position, jerseyNumber, age, height, weight, college], function (err) {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        res.status(201).json({
            message: 'Player created successfully',
            id: this.lastID
        });
    });
};

const getAllPlayers = (req, res) => {
    const { team, position, search } = req.query;

    let sql = 'SELECT * FROM players WHERE 1 = 1';
    let params = [];

    if (team) {
        sql += ' AND team = ?';
        params.push(team);
    }

    if (position) {
        sql += ' AND position = ?';
        params.push(position);
    }

    if (search) {
        sql += ' AND name LIKE ?';
        params.push(`%${search}%`);
    }

    sql += ' ORDER BY name ASC';

    db.all(sql, params, (err, rows) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        res.status(200).json(rows);
    });
};

const getPlayerById = (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: 'Invalid player ID'
        });
    }

    const sql = 'SELECT * FROM players WHERE id = ?';

    db.get(sql, [id], (err, row) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        if (!row) {
            return res.status(404).json({
                error: 'Player not found'
            });
        }

        res.status(200).json(row);
    });
};

const updatePlayer = (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: 'Invalid player ID'
        });
    }
    const { name, team, position, jerseyNumber, age, height, weight, college } = req.body;

    if (!name || !team || !position) {
        return res.status(400).json({
            error: 'Name, team and position are required'
        });
    }

    const sql = `UPDATE players SET
        name = ?, team = ?, position = ?,
        jerseyNumber = ?, age = ?, height = ?,
        weight = ?, college = ?
        WHERE id = ?`;

    db.run(sql, [name, team, position, jerseyNumber, age, height, weight, college, id], function (err) {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        if (this.changes === 0) {
            return res.status(404).json({
                error: 'Player not found'
            });
        }

        res.status(200).json({
            message: 'Player updated successfully'
        });
    });
};

const deletePlayer = (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: 'Invalid player ID'
        });
    }

    const sql = 'DELETE FROM players WHERE id = ?';

    db.run(sql, [id], function (err) {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        if (this.changes === 0) {
            return res.status(404).json({
                error: 'Player not found'
            });
        }

        res.status(200).json({
            message: 'Player deleted successfully'
        });
    });
};

module.exports = {
    createPlayer,
    getAllPlayers,
    getPlayerById,
    updatePlayer,
    deletePlayer
}