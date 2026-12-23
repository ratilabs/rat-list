const cookieParser = require('cookie-parser');
const { timingSafeEqual } = require('node:crypto');
const { rateLimit } = require('express-rate-limit');

const express = require('express');

const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const app = express();
const port = 3000;

const dataFile = path.join(__dirname, 'items.json');

app.use(express.json());

const accessCode = process.env.RATLIST_ACCESS_CODE;
const cookieSecret = process.env.RATLIST_COOKIE_SECRET;

if (!accessCode || !cookieSecret) {
    throw new Error('Authentication configuration missing');
}

app.use(cookieParser(cookieSecret));

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: { error: 'Too many login attempts' }
});

app.post('/api/login', loginLimiter, (req, res) => {
    const supplied = Buffer.from(String(req.body?.code ?? ''));
    const expected = Buffer.from(accessCode);

    if (supplied.length !== expected.length ||
        !timingSafeEqual(supplied, expected)) {
        return res.status(401).json({
            error: 'Invalid access code'
        });
    }

    res.cookie('ratlist_session', 'authenticated', {
        signed: true,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 365 * 24 * 60 * 60 * 1000
    });

    res.json({ authenticated: true });
});

app.use('/api/items', (req, res, next) => {
    if (req.signedCookies.ratlist_session !== 'authenticated') {
        return res.status(401).json({
            error: 'Authentication required'
        });
    }

    next();
});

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
