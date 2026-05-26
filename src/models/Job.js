const db = require("../db/database");

// Create a new job listing
//db.prepare prepares an SQl query to run safely and sufficiently

function createJob({ title, company, location, category, salary, description, url }) {
  const stmt = db.prepare(`
    INSERT INTO jobs (title, company, location, category, salary, description, url)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  //,run is used for INSERT,UPDATE and DELETE
  const result = stmt.run(title, company, location, category, salary, description, url);

  return { id: result.lastInsertRowid };
}

// Get all jobs
function getAllJobs() {
  const stmt = db.prepare(`
    SELECT * FROM jobs ORDER BY posted_at DESC
  `);

  return stmt.all();
}

// Find jobs by keyword and location
function findJobs(keyword, location) {
  const stmt = db.prepare(`
    SELECT * FROM jobs
    WHERE title LIKE ? AND location LIKE ?
  `);

  return stmt.all(`%${keyword}%`, `%${location}%`);
}

module.exports = {
  createJob,
  getAllJobs,
  findJobs,
};