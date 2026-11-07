const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');
const express = require('express');
// const db = require('./database');

const app = express();
const PORT = 3000;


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
                description TEXT
            )
        `, (tableErr) => {
            if (tableErr) {
                console.error('Error creating table:', tableErr.message);
            }
        });

        // Read CSV and parse it
        const csv = fs.readFileSync('VST_Database.csv', 'utf8').split('\n').slice(1); // Skip header
        console.log(csv);

        for (const line of csv) {
            if (!line.trim()) 
                continue;
            const [name, type, category, description] = line.split(',');
            
            db.prepare('INSERT INTO vstplugins (name, type, category, description) VALUES (?, ?, ?, ?)').run(name, type, category, description);          
            
        }

    }
});


console.log('Import complete!');