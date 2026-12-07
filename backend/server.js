const express = require('express');

const app = express();
const port = 3000;

app.get('/api/status', (req, res) => {
    res.json({ status: 'ok', application: 'rat-list' });
});

app.listen(port, '127.0.0.1', () => {
    console.log(`rat-list backend running on port ${port}`);
})
