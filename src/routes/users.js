// Routes just map HTTP methods + paths to controller functions.
// Keep no logic here.

const express = require('express');
const router = express.Router();
const usersController = require('../controllers/users');

router.post('/', usersController.createUser);
router.get('/', usersController.getAllUsers);
router.get('/:id', usersController.getUserById);

module.exports = router;