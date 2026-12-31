
const express = require('express');
const path = require('path');
const client = require('prom-client');
const db = require('./db');

const app = express();
const PORT = 3000;

app.use(express.json());

client.collectDefaultMetrics();

// Backend health check
app.get('/health', (req, res) => {
    res.json({ status: 'Backend is healthy' });
});

// Prometheus metrics
app.get('/metrics', async (req, res) => {
    res.set('Content-Type', client.register.contentType);
    res.end(await client.register.metrics());
});

// CREATE TODO
app.post('/api/todos', async (req, res) => {
    try {
        const { title } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({ error: 'Title is required' });
        }

        const [result] = await db.execute(
            'INSERT INTO todos (title) VALUES (?)',
            [title.trim()]
        );

        res.status(201).json({
            message: 'Todo created',
            id: result.insertId,
            title: title.trim()
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Database error' });
    }
});

// READ ALL TODOS
app.get('/api/todos', async (req, res) => {
    try {
        const [rows] = await db.execute(
            'SELECT * FROM todos ORDER BY id DESC'
        );

        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Database error' });
    }
});

// UPDATE TODO
app.put('/api/todos/:id', async (req, res) => {
    try {
        const { title, completed } = req.body;
        const { id } = req.params;

        const [result] = await db.execute(
            'UPDATE todos SET title = COALESCE(?, title), completed = COALESCE(?, completed) WHERE id = ?',
            [title ?? null, completed ?? null, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Todo not found' });
        }

        res.json({ message: 'Todo updated' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Database error' });
    }
});

// DELETE TODO
app.delete('/api/todos/:id', async (req, res) => {
    try {
        const [result] = await db.execute(
            'DELETE FROM todos WHERE id = ?',
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Todo not found' });
        }

        res.json({ message: 'Todo deleted' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Database error' });
    }
});

// Serve React frontend
app.use(express.static(path.join(__dirname, 'dist')));

app.get('/{*splat}', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Backend running on port ${PORT}`);
});
