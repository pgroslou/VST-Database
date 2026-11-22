// database.js
const sqlite3 = require('sqlite3').verbose();

// Open or create the database file
const db = new sqlite3.Database('./products.db', (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        
        // Initialize the table
        db.run(`
            CREATE TABLE IF NOT EXISTS vstplugins (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                type TEXT NOT NULL,
                category TEXT NOT NULL,
                description TEXT,
                standalone TEXT,
                vstversion TEXT,
                folder TEXT,
                plugincode TEXT
            )
        `, (tableErr) => {
            if (tableErr) {
                console.error('Error creating vstplugins table:', tableErr.message);
            }
        });

        db.run(`
            CREATE TABLE IF NOT EXISTS vstdbaccounts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL,
                pword TEXT NOT NULL                
            )
        `, (tableErr) => {
            if (tableErr) {
                console.error('Error creating vstdbaccounts table:', tableErr.message);
            }
        });

        db.run(`
            CREATE TABLE IF NOT EXISTS VSTDownloads (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                VSTID INTEGER NOT NULL,
                Downloads INTEGER NOT NULL DEFAULT 0
            )
        `, (tableErr) => {
            if (tableErr) {
                console.error('Error creating VSTDownloads table:', tableErr.message);
            }
        });




    }
});

module.exports = db;
