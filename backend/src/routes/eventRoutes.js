const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const authController = require('../controllers/authController');

router.get('/', eventController.getAllEvents);
router.post('/', authController.protect, eventController.createEvent);

module.exports = router;
