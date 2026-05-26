// src/controllers/alerts.js
const db = require('../db/database');
const { sendEmail } = require('../services/email');
const { sendSMS } = require('../services/sms');

// POST /alerts — Create a new alert for a user
function createAlert(req, res) {
  const { user_id, keyword, location } = req.body || {};

  if (!user_id || !keyword) {
    return res.status(400).json({ error: 'user_id and keyword are required' });
  }

  // Make sure the user actually exists before creating an alert for them
  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(user_id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  try {
    const result = db.prepare(`
      INSERT INTO alerts (user_id, keyword, location)
      VALUES (?, ?, ?)
    `).run(user_id, keyword, location || null);

    const newAlert = db.prepare('SELECT * FROM alerts WHERE id = ?').get(result.lastInsertRowid);
    return res.status(201).json({ message: 'Alert created', alert: newAlert });

  } catch (err) {
    console.error('Error creating alert:', err.message);
    return res.status(500).json({ error: 'Could not create alert' });
  }
}

// POST /alerts/send — Match jobs to alerts and send notifications
async function sendAlerts(req, res) {
  try {
    const alerts = db.prepare('SELECT * FROM alerts').all();
    const jobs = db.prepare('SELECT * FROM jobs ORDER BY posted_at DESC LIMIT 10').all();

    let totalSent = 0;

    for (const alert of alerts) {
      const user = db.prepare('SELECT * FROM users WHERE id = ?').get(alert.user_id);
      if (!user) continue;

      // Match jobs where title/description/location contain the alert keyword
      const matchedJobs = jobs.filter(job => {
        const text = `${job.title} ${job.description || ''} ${job.location || ''}`.toLowerCase();
        const keywordMatch = text.includes(alert.keyword.toLowerCase());
        const locationMatch = !alert.location || text.includes(alert.location.toLowerCase());
        return keywordMatch && locationMatch;
      });

      for (const job of matchedJobs) {
        // Send email if not already sent via email
        const emailExists = db.prepare(`
          SELECT id FROM notifications WHERE user_id = ? AND job_id = ? AND channel = 'email'
        `).get(user.id, job.id);

        if (!emailExists) {
          try {
            await sendEmail(user, job);
            db.prepare(`
              INSERT INTO notifications (user_id, job_id, channel, status)
              VALUES (?, ?, 'email', 'sent')
            `).run(user.id, job.id);
            totalSent++;
          } catch (err) {
            console.error('Email failed for user', user.id, ':', err.message);
            // Log the failure but don't crash — other users should still get notified
            db.prepare(`
              INSERT INTO notifications (user_id, job_id, channel, status)
              VALUES (?, ?, 'email', 'failed')
            `).run(user.id, job.id);
          }
        }

        // Send SMS if user has a phone and not already sent via SMS
        if (user.phone) {
          const smsExists = db.prepare(`
            SELECT id FROM notifications WHERE user_id = ? AND job_id = ? AND channel = 'sms'
          `).get(user.id, job.id);

          if (!smsExists) {
            try {
              await sendSMS(user, job);
              db.prepare(`
                INSERT INTO notifications (user_id, job_id, channel, status)
                VALUES (?, ?, 'sms', 'sent')
              `).run(user.id, job.id);
              totalSent++;
            } catch (err) {
              console.error('SMS failed for user', user.id, ':', err.message);
              db.prepare(`
                INSERT INTO notifications (user_id, job_id, channel, status)
                VALUES (?, ?, 'sms', 'failed')
              `).run(user.id, job.id);
            }
          }
        }
      }
    }

    return res.json({ message: 'Alerts processed', totalSent });

  } catch (err) {
    console.error('sendAlerts error:', err.message);
    return res.status(500).json({ error: 'Could not process alerts' });
  }
}

// GET /alerts/history/:userId — Get notification history for a user
function getAlertHistory(req, res) {
  const { userId } = req.params;

  // Make sure the user exists first
  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  try {
    const notifications = db.prepare(`
      SELECT n.id, n.channel, n.status, n.sent_at,
             j.title, j.company, j.location, j.url
      FROM notifications n
      JOIN jobs j ON n.job_id = j.id
      WHERE n.user_id = ?
      ORDER BY n.sent_at DESC
    `).all(userId);

    return res.status(200).json({ notifications });

  } catch (err) {
    console.error('Error fetching history:', err.message);
    return res.status(500).json({ error: 'Could not fetch notification history' });
  }
}

module.exports = { createAlert, sendAlerts, getAlertHistory };