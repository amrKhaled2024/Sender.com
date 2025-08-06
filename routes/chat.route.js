const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chat.contoller.js');


// router.use(chatController.populateUser);
router.get('/chat', chatController.getChatAll);
router.get('/chat/:id/messages', chatController.getChatById);

module.exports = router;