const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 5000;
const SECRET_KEY = 'your_secret_key_here_change_in_production';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// MySQL connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Vinitha@123', // Add your MySQL password here
    database: 'crm_system'
});

db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err);
        return;
    }
    console.log('Connected to MySQL database');
});

// Middleware to verify JWT token
const verifyToken = (req, res, next) => {
    const token = req.headers['authorization'];
    
    if (!token) {
        return res.status(403).json({ error: 'No token provided' });
    }
    
    jwt.verify(token.split(' ')[1], SECRET_KEY, (err, decoded) => {
        if (err) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        req.userId = decoded.id;
        next();
    });
};

// ============= API ROUTES =============

// Admin Login
// Admin Login (Simplified for testing with plain password)
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    db.query('SELECT * FROM admins WHERE username = ? AND password = ?', [username, password], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        
        if (results.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        const admin = results[0];
        const token = jwt.sign({ id: admin.id, username: admin.username }, SECRET_KEY, { expiresIn: '24h' });
        res.json({ token, username: admin.username });
    });
});
// Get all leads (Protected)
app.get('/api/leads', verifyToken, (req, res) => {
    db.query('SELECT * FROM leads ORDER BY created_at DESC', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Create new lead (Public - for website form)
app.post('/api/leads', (req, res) => {
    const { name, email, phone, source } = req.body;
    
    db.query(
        'INSERT INTO leads (name, email, phone, source) VALUES (?, ?, ?, ?)',
        [name, email, phone, source || 'website'],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: result.insertId, message: 'Lead created successfully' });
        }
    );
});

// Update lead status (Protected)
app.put('/api/leads/:id', verifyToken, (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    
    db.query('UPDATE leads SET status = ? WHERE id = ?', [status, id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Lead updated successfully' });
    });
});

// Get notes for a lead (Protected)
app.get('/api/leads/:id/notes', verifyToken, (req, res) => {
    const { id } = req.params;
    
    db.query('SELECT * FROM notes WHERE lead_id = ? ORDER BY created_at DESC', [id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Add note to lead (Protected)
app.post('/api/leads/:id/notes', verifyToken, (req, res) => {
    const { id } = req.params;
    const { note } = req.body;
    
    db.query('INSERT INTO notes (lead_id, note) VALUES (?, ?)', [id, note], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: result.insertId, message: 'Note added successfully' });
    });
});

// Get analytics (Protected)
app.get('/api/analytics', verifyToken, (req, res) => {
    const queries = {
        total: 'SELECT COUNT(*) as count FROM leads',
        new: 'SELECT COUNT(*) as count FROM leads WHERE status = "new"',
        contacted: 'SELECT COUNT(*) as count FROM leads WHERE status = "contacted"',
        converted: 'SELECT COUNT(*) as count FROM leads WHERE status = "converted"'
    };
    
    Promise.all(Object.values(queries).map(q => {
        return new Promise((resolve, reject) => {
            db.query(q, (err, result) => {
                if (err) reject(err);
                else resolve(result[0].count);
            });
        });
    })).then(([total, newLeads, contacted, converted]) => {
        res.json({ total, new: newLeads, contacted, converted });
    }).catch(err => {
        res.status(500).json({ error: err.message });
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
// Delete lead (Protected)
app.delete('/api/leads/:id', verifyToken, (req, res) => {
    const { id } = req.params;
    
    // Notes will be deleted automatically due to ON DELETE CASCADE
    db.query('DELETE FROM leads WHERE id = ?', [id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Lead not found' });
        }
        
        res.json({ message: 'Lead deleted successfully' });
    });
});