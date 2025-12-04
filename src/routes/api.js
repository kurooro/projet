const express = require('express');
const router = express.Router();
const requestController = require('../controllers/requestController');
const catalogController = require('../controllers/catalogController');

// Define routes
router.post('/request', requestController.createRequest);
router.get('/catalog', catalogController.getCatalog);

module.exports = router;
