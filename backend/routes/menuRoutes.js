const express = require('express');
const router = express.Router();
const { getAllMenus, createMenu } = require('../controllers/menuController');

router.get('/', getAllMenus);
router.post('/', createMenu);

module.exports = router;