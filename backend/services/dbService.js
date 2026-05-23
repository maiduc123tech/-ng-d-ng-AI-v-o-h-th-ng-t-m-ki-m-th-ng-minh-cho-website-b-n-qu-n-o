const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const DB_PATH = path.join(__dirname, '../database/clothes.db');
const SCHEMA_PATH = path.join(__dirname, '../database/schema.sql');
const SEED_PATH = path.join(__dirname, '../database/seed.sql');

let db = null;

function getDb() {
    if (!db) {
        db = new sqlite3.Database(DB_PATH);
    }
    return db;
}

function runSqlFile(filePath) {
    const sql = fs.readFileSync(filePath, 'utf8');
    return new Promise((resolve, reject) => {
        getDb().exec(sql, (err) => {
            if (err) {
                reject(err);
            } else {
                resolve();
            }
        });
    });
}

function initDatabase() {
    return new Promise((resolve, reject) => {
        getDb().get(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='Products'",
            (tableErr, tableRow) => {
                if (tableErr) {
                    reject(tableErr);
                    return;
                }

                if (!tableRow) {
                    runSqlFile(SCHEMA_PATH)
                        .then(() => runSqlFile(SEED_PATH))
                        .then(resolve)
                        .catch(reject);
                    return;
                }

                getDb().get('SELECT COUNT(*) AS count FROM Products', (countErr, countRow) => {
                    if (countErr) {
                        reject(countErr);
                        return;
                    }

                    if (countRow.count === 0) {
                        runSqlFile(SEED_PATH).then(resolve).catch(reject);
                        return;
                    }

                    getDb().get(
                        "SELECT COUNT(*) AS staleCount FROM Products WHERE image LIKE '/frontend%'",
                        (staleErr, staleRow) => {
                            if (staleErr) {
                                reject(staleErr);
                                return;
                            }

                            if (staleRow.staleCount > 0) {
                                getDb().exec('DELETE FROM Products', (deleteErr) => {
                                    if (deleteErr) {
                                        reject(deleteErr);
                                        return;
                                    }
                                    runSqlFile(SEED_PATH).then(resolve).catch(reject);
                                });
                                return;
                            }

                            resolve();
                        }
                    );
                });
            }
        );
    });
}

function query(sql, params = []) {
    return new Promise((resolve, reject) => {
        getDb().all(sql, params, (err, rows) => {
            if (err) {
                reject(err);
            } else {
                resolve(rows);
            }
        });
    });
}

module.exports = {
    initDatabase,
    query
};
