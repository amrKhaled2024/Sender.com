const express = require('express')
const router = express.Router();
const authController = require('../controllers/auth.controller.js');

// POST /signin
router.post('/signin', authController.PostSignIn);

router.post('/signup', authController.PostSignUp);

router.get('/signin', authController.GetSignIn);

router.get('/signup', authController.GetSignUp);

module.exports = router;