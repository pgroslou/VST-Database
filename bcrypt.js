const sqlite3 = require('sqlite3').verbose();
// const express = require('express');
const bcrypt = require('bcrypt');

// const app = express();

const args = process.argv;

if(args.length < 4) {
    console.log('Usage: node bcrypt.js <username> <password>');
    return;
}

console.log(args);

const username = args[2];
const password = args[3];

const db = new sqlite3.Database('./products.db', async (err) => {    
       
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');  

        try {
            const salt = await bcrypt.genSalt();
            const hashedPassword = await bcrypt.hash(password, salt);

            db.prepare('INSERT INTO vstdbaccounts (username, pword) VALUES (?, ?)').run(username, hashedPassword);          
        } catch {
            console.error('Error opening database:', err.message);
        }         
            
    }
    console.log('Created user');
    
});
