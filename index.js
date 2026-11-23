// index.js
const express = require('express');
const db = require('./database');
const fs = require('fs/promises');
const multer = require('multer');
const path = require('path');
const net = require('net');
const bcrypt = require('bcrypt');

const app = express();
const PORT = 4000;

app.use(express.json());
app.use(express.static('public')); // Serves your HTML UI

// GET: Retrieve all VSTs
app.get('/api/vstplugins', (req, res) => { 
    // const orderBy =  req.query.orderBy;
    const filterfield = req.query.filterfield;
    const filtervalue = req.query.filtervalue;
    // const sd = req.query.sd;

    let sql = "";    
    
    if (filterfield === undefined) {
          sql = `SELECT * FROM vstplugins`;  //ORDER BY ${orderBy} ${sd}
      } else {
          sql = `SELECT * FROM vstplugins WHERE ${filterfield} LIKE '${filtervalue}'`;  //ORDER BY ${orderBy} ${sd}
     }
        
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// GET VSTDownloads records
app.get('/VSTDownloads', (req, res) => { 
    
    let sql = `SELECT VSTDownloads.VSTID, vstplugins.name, VSTDownloads.Downloads 
    FROM vstplugins, VSTDownloads 
    WHERE VSTDownloads.VSTID = vstplugins.id
    ORDER BY vstplugins.name;`;
            
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// Full Text Search
app.get('/search/:item', (req, res) => {   

    const { item } = req.params;
    let i = item;
    if (item.includes('-')) {
      i = item.replace('-',' ');
    }
    
    let sql = `SELECT * FROM Search WHERE Search='${i}'`;        

    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// POST: Add a new product
app.post('/api/vstplugins', (req, res) => {
    const { name, type, category, description, standalone, vstversion, folder, plugincode } = req.body;
    const sql = 'INSERT INTO vstplugins (name, type, category, description, standalone, vstversion, folder, plugincode) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
    const sql2 = 'INSERT INTO Search (name, type, category, folder) VALUES (?, ?, ?, ?)';
    
    db.run(sql, [name, type, category, description, standalone, vstversion, folder, plugincode], function (err) {
      if (err) return res.status(500).json({ error: err.message });      
      res.status(200).json({ id: this.lastID, name, type, category, description, standalone, vstversion, folder, plugincode });
    });
    
    db.run(sql2, [name, type, category, folder], function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(200);  //.json({ name, type, category, folder });
    });
});

// PATCH: Update record
app.patch('/api/vstplugins/:id', (req, res) => {
    const { id } = req.params;
    const { name, type, category, description, standalone, vstversion, folder, plugincode } = req.body;
    const sql = `UPDATE vstplugins SET name=?, type=?, category=?, description=?, standalone=?, vstversion=?, folder=?, plugincode=?
WHERE id=${id}`;  
    const sql2 = `UPDATE Search SET name=?, type=?, category=?, folder=? WHERE name='${name}'`;    
    // console.log(sql);
    // console.log(sql2);
    
    db.run(sql, [name, type, category, description, standalone, vstversion, folder, plugincode], function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(200).json({ id: this.lastID, name, type, category, description, standalone, vstversion, folder, plugincode });        
    });     
    
    db.run(sql2, [name, type, category, folder], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(200);
    }); 
});

app.get('/api/vstplugins/:id', (req, res) => {     
    const sql = `SELECT * FROM vstplugins WHERE id = ?`;                

    db.all(sql, req.params.id, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });           
    });
});

// PATCH: VSTDownloads
app.patch('/VSTDownloads/:id', (req, res) => {
  const { id } = req.params;    
  const sql = `UPDATE VSTDownloads SET Downloads = COALESCE(Downloads, 0) + 1 WHERE VSTID = ?;`;        
  
  db.run(sql, id, function (err) {
    if (err) {
      console.log(err.message);
      return res.status(500).json({ error: err.message });    }
    res.status(200);
  }); 
});

app.get('/VSTDownloads/:id', (req, res) => {     
    const sql = `SELECT * FROM VSTDownloads WHERE id = ?`;                    

    db.all(sql, req.params.id, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });           
    });
});

// Add Downloads record...
app.post('/AddVSTDownloads/:vstid', (req, res) => {
    
    const sql = `INSERT INTO VSTDownloads (VSTID, Downloads) VALUES (?, 0)`;        
    
    db.run(sql, [req.params.vstid], function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(200);  
    });
});


// Login query...
app.get('/login/:username/:pword', (req, res) => {     
    const { username, pword } = req.params;    
    const sql = `SELECT * FROM vstdbaccounts WHERE username = '${username}'`;                
    let token = 0;
    let errMsg = '';

    db.all(sql, [],  async (err, rows) => {     

      if(rows.length) {        
        try {
          if(await bcrypt.compare(pword, rows[0].pword)) {        
            token = 1;                        
            errMsg = 'Login Successfull!';
          } else {
            errMsg = 'Password not Valid';             
          }
        } catch {
          res.status(500).send();
        }
      } else {
        errMsg = 'User Not Found';        
      }
      // console.log(errMsg);
      
      res.json({ data: rows, token: token, errMsg: errMsg });           
    });
});

// DELETE: Remove a product by ID
app.delete('/api/vstplugins/:id/:name', (req, res) => {
    const sql = 'DELETE FROM vstplugins WHERE id = ?';    
    const sql2 = 'DELETE FROM Search WHERE name = ?';   
    const sql3 = 'DELETE FROM VSTDownloads WHERE VSTID = ?';        
    
    db.run(sql, req.params.id, function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Deleted successfully' });        
    });    

    db.run(sql2, req.params.name, function (err) {
        if (err) {
          return res.status(500).json({ error: err.message }); 
        }
        res.status(200);
    });

    db.run(sql3, req.params.id, function (err) {
        if (err) {
          return res.status(500).json({ error: err.message }); 
        }
        res.status(200);
    });
});

const DESTINATIONS = {
  plugins: 'public/plugins/',  
  images: 'public/images/'
};

// Upload Plugins...
const storage = multer.diskStorage({
  
  destination: (req, file, cb) => {    
    const dir = DESTINATIONS[req.body.fileupload];    
    if (!dir) return cb(new Error('Invalid destination'));
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    // never trust the client's filename
    const fn = file.originalname;  
    cb(null, `${fn}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 * 100 }, // 524 MB
  fileFilter: (req, file, cb) => {
    const ok = "*.*";
    cb(ok ? null : new Error('Unsupported file type'), ok);
  }
});

app.post('/api/vstplugins/plugins', upload.array('files', 5), (req, res) => {
  
  if(!req.files.length) return res.status(400).send(`<h2>Error: No file(s) Selected</h2><br/><a href="/">Back Home</a>`); 
  let fl = req.files.map(f => f.filename);
  res.status(200).send(`<h2>File(s) uploaded: ${fl} </h2><br/><a href="/">Back Home</a>`);

});

app.use((err, req, res, next) => {
  
  if (err) {
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {      
      return res.status(400).send(`<h2>Error: More than 5 files selected</h2><br/><a href="/">Back Home</a>`); 
    }    
    return res.status(400).send(`<h2>Error: ${err.message}</h2><br/><a href="/">Back Home</a>`); 
  }
  next(err);
});

function isPortAvailable(port, host = 'localhost') {
  return new Promise((resolve) => {
    const tester = net.createServer()
      .once('error', (err) => {
        resolve(err.code !== 'EADDRINUSE');
      })
      .once('listening', () => {
        tester.close(() => resolve(true));
      })
        app.listen(port, () => console.log(`Server running on http://localhost:${port}?orderBy=name`));      
        // app.listen(port, () => console.log(`Server running on http://localhost:${port}?orderBy=name`));
  });
}

// usage    
(async () => {
  console.log(await isPortAvailable(PORT)); // true or false
})();

// app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}?orderBy=name`));
