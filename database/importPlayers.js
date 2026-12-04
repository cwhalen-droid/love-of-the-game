const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const db = require('./db');

const players = [];

fs.createReadStream(path.join(__dirname, '../data/roster_2026.csv'))
    .pipe(csv())
    .on('data', (row) => {
        if (row.status === 'ACT') {
            players.push(row);
        }
    })
    .on('end', () => {
        db.serialize(() => {
            db.run('BEGIN TRANSACTION');

            db.run('DELETE FROM players');

            const sql = `INSERT INTO players
                (name, team, position, jerseyNumber, age,
                height, weight, college, headshot)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

            const stmt = db.prepare(sql);

            let failed = false;

            players.forEach((player) => {
                const birthDate = new Date(player.birth_date);
                const today = new Date();

                let age = today.getFullYear() - birthDate.getFullYear();

                if (
                    today.getMonth() < birthDate.getMonth() ||
                    (today.getMonth() === birthDate.getMonth() &&
                    today.getDate() < birthDate.getDate())
                ) {
                    age--;
                }

                const inches = Number(player.height);
                const height = inches
                    ? `${Math.floor(inches / 12)}'${inches % 12}"`
                    : null;

                stmt.run([
                    player.full_name,
                    player.team,
                    player.position,
                    player.jersey_number || null,
                    Number.isNaN(age) ? null : age,
                    height,
                    player.weight || null,
                    player.college,
                    player.headshot_url
                ], (err) => {
                    if (err) {
                        failed = true;
                        console.log(err.message);
                    }
                });
            });

            stmt.finalize((err) => {
                if (err || failed) {
                    db.run('ROLLBACK', () => db.close());
                    console.log('Import failed');
                    return;
                }

                db.run('COMMIT', (err) => {
                    if (err) {
                        console.log(err.message);
                    } else {
                        console.log(`Successfully imported ${players.length} NFL players`);
                    }

                    db.close();
                });
            });
        });
    });