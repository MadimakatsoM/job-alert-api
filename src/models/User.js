// The model's job: talk directly to the database.

const db = require('../db/database');

const User = {
  // Create a new user and return the created record
  create(name, email, phone) {
    const stmt = db.prepare(`
      INSERT INTO users (name, email, phone)
      VALUES (?, ?, ?)
    `);

    // better-sqlite3 is synchronous — no need for async/await
    const result = stmt.run(name, email, phone);

    // After INSERT, fetch and return the newly created user
    return User.findById(result.lastInsertRowid);
  },

  // Find a user by their ID
  findById(id) {
    return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  },

  // Find a user by email (useful for checking duplicates)
  findByEmail(email) {
    return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  },

  // Return all users
  findAll() {
    return db.prepare('SELECT * FROM users').all();
  }
};

module.exports = User;