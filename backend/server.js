const express = require('express');

const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const app = express();
const port = 3000;

const dataFile = path.join(__dirname, 'items.json');

app.use(express.json());

function loadData() {
    if (!fs.existsSync(dataFile)) {
        return { items: [], history: [] };
    }

    return JSON.parse(fs.readFileSync(dataFile, 'utf8'));
}

function saveData(data) {
    fs.writeFileSync(dataFile + '.tmp', JSON.stringify(data, null, 4));
    fs.renameSync(dataFile + '.tmp', dataFile);
}

app.get('/api/status', (req, res) => {
    res.json({ status: 'ok', application: 'rat-list' });
});

app.get('/api/items', (req, res) => {
    res.json(loadData());
});


app.post('/api/items', (req, res) => {
    const { name, amount, note, store } = req.body;

    if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({
            error: 'Item name is required'
        });
    }

    const data = loadData();

    const item = {
        id: randomUUID(),
        name: name.trim(),
        amount: amount || '',
        note: note || '',
        store: store || '',
        checked: false
    };

    data.items.push(item);

    if (!data.history.some(
        name => name.toLowerCase() === item.name.toLowerCase()
    )) {
        data.history.push(item.name);
    }

    saveData(data);

    res.status(201).json(item);
});


app.patch('/api/items/:id', (req, res) => {
    const data = loadData();

    const item = data.items.find(
        item => item.id === req.params.id
    );

    if (!item) {
        return res.status(404).json({ error: 'Item not found' });
    }

    if (typeof req.body?.checked !== 'boolean') {
        return res.status(400).json({ error: 'Invalid checked value' });
    }

    item.checked = req.body.checked;

    saveData(data);
    res.json(item);
});


app.delete('/api/items/:id', (req, res) => {
    const data = loadData();

    const index = data.items.findIndex(
        item => item.id === req.params.id
    );

    if (index === -1) {
        return res.status(404).json({ error: 'Item not found' });
    }

    data.items.splice(index, 1);

    saveData(data);
    res.status(204).end();
});

app.listen(port, '127.0.0.1', () => {
    console.log(`rat-list backend running on port ${port}`);
})
