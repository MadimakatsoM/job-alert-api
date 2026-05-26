const db = require("../db/database");

// Create a new user in the database
function createUser({ name, email, phone }) {
  const stmt = db.prepare(`
    INSERT INTO users (name, email, phone)
    VALUES (?, ?, ?)
  `);

  const result = stmt.run(name, email, phone);

  return { id: result.lastInsertRowid, name, email, phone };
}

// Get one user by their ID
//.get() return a single row
function getUserById(id) {
  const stmt = db.prepare(`
    SELECT * FROM users WHERE id = ?
  `);

  return stmt.get(id);
}

// Get all users from the database
//.all() multiple rows (array)
function getAllUsers() {
  const stmt = db.prepare(`
    SELECT * FROM users
  `);

  return stmt.all();
}

module.exports = {
  createUser,
  getUserById,
  getAllUsers,
};