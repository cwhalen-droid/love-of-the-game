const express = require('express');
const app = express();
const port = 5000;

const db = require('./database/db');
const playerRoutes = require('./routes/playerRoutes');
const tradeRoutes = require('./routes/tradeRoutes');
const depthRoutes = require('./routes/depthRoutes');

app.use(express.json());

app.use('/api/players', playerRoutes);
app.use('/api/trades', tradeRoutes);
app.use('/api/depth-charts', depthRoutes);


app.use(express.static('public'));

app.listen(port, () => {
    console.log(`Love of the Game running on port ${port}`);
});