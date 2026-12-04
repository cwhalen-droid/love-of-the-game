const express = require('express');
const router = express.Router();

const {
    getDepthChart,
    saveDepthChart
} = require('../controllers/depthController');

router.route('/:team')
    .get(getDepthChart)
    .put(saveDepthChart);

module.exports = router;