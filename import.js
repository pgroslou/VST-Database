const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const args = process.argv;

if(args.length < 3) {
    console.log('Usage: node import.js <filename.csv>');
    return;
}

const filename = args[2];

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
                console.error('Error creating table:', tableErr.message);
            }
        });

        // Read CSV and parse it
        const csv = fs.readFileSync(filename, 'utf8').split('\n').slice(1); // Skip header
        console.log(csv);

        for (const line of csv) {
            if (!line.trim()) 
                continue;
            const [name, type, category, description] = line.split(',');
            
            db.prepare('INSERT INTO vstplugins (name, type, category, description, standalone, vstversion, folder, plugincode) VALUES (?, ?, ?, ?)').run(name, type, category, description);          
            
        }

    }
});


console.log('Import complete!');