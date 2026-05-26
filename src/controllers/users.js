// src/controllers/users.js
// The controller's job: validate the request, call the model, send a response.
// It should NOT contain any SQL or database logic.

const User = require('../models/User');

const usersController = {

  // POST /users — Create a new user
  createUser(req, res) {
    // 1. Safely extract fields from req.body
    //    If req.body is somehow still undefined, default to {} so destructuring doesn't crash
    const { name, email, phone } = req.body || {};

    // 2. Validate required fields before touching the database
    if (!name || !email) {
      return res.status(400).json({
        error: 'Validation failed',
        message: 'name and email are required fields'
      });
    }

    // 3. Basic email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        error: 'Validation failed',
        message: 'Please provide a valid email address'
      });
    }

    // 4. Check for duplicate email
    const existing = User.findByEmail(email);
    if (existing) {
      return res.status(409).json({
        error: 'Conflict',
        message: 'A user with this email already exists'
      });
    }

    // 5. Try to create the user — wrap in try/catch so DB errors don't crash the server
    try {
      const newUser = User.create(name, email, phone || null);
      return res.status(201).json({
        message: 'User created successfully',
        user: newUser
      });
    } catch (err) {
      console.error('Error creating user:', err.message);
      return res.status(500).json({
        error: 'Database error',
        message: 'Could not create user. Please try again.'
      });
    }
  },

  // GET /users — Get all users
  getAllUsers(req, res) {
    try {
      const users = User.findAll();
      return res.status(200).json({ users });
    } catch (err) {
      console.error('Error fetching users:', err.message);
      return res.status(500).json({ error: 'Could not fetch users' });
    }
  },

  // GET /users/:id — Get a single user
  getUserById(req, res) {
    try {
      const user = User.findById(req.params.id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      return res.status(200).json({ user });
    } catch (err) {
      console.error('Error fetching user:', err.message);
      return res.status(500).json({ error: 'Could not fetch user' });
    }
  }

};

module.exports = usersController;