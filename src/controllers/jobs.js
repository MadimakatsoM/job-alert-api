const db = require('../db/database');

// POST /jobs — Add a new job
function addJob(req, res) {
  const { title, company, location, description, url } = req.body || {};

  // Validate required fields
  if (!title || !company) {
    return res.status(400).json({ error: 'title and company are required' });
  }

  try {
    const stmt = db.prepare(`
      INSERT INTO jobs (title, company, location, description, url)
      VALUES (?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      title,
      company,
      location    || null,
      description || null,
      url         || null
    );

    // Return the full created job, not just the ID
    const newJob = db.prepare('SELECT * FROM jobs WHERE id = ?').get(result.lastInsertRowid);
    return res.status(201).json({ message: 'Job added', job: newJob });

  } catch (err) {
    console.error('Error adding job:', err.message);
    return res.status(500).json({ error: 'Could not add job' });
  }
}

// GET /jobs — Get all jobs
function getJobs(req, res) {
  try {
    const jobs = db.prepare('SELECT * FROM jobs ORDER BY posted_at DESC').all();
    return res.status(200).json({ jobs });
  } catch (err) {
    console.error('Error fetching jobs:', err.message);
    return res.status(500).json({ error: 'Could not fetch jobs' });
  }
}

module.exports = { addJob, getJobs };