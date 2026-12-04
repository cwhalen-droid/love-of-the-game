const express = require('express');
const router = express.Router();

const { executeTrade } = require('../controllers/tradeController');

router.route('/')
    .post(executeTrade);

module.exports = router;