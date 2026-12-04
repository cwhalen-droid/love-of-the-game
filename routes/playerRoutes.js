const express = require('express');
const router = express.Router();

const {
    createPlayer,
    getAllPlayers,
    getPlayerById,
    updatePlayer,
    deletePlayer
} = require('../controllers/playerController');

router.route('/')
    .get(getAllPlayers)
    .post(createPlayer);

router.route('/:id')
    .get(getPlayerById)
    .put(updatePlayer)
    .delete(deletePlayer);

module.exports = router;