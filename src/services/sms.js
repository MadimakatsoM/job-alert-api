const twilio = require('twilio');

async function sendSMS(user, job) {
  const client = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );

  const message = await client.messages.create({
    body: `Hi ${user.name}! New job: ${job.title} at ${job.company} in ${job.location || 'SA'}. Apply: ${job.url || 'N/A'}`,
    messagingServiceSid: process.env.TWILIO_MESSAGING_SERVICE_SID,
    to: user.phone
  });

  console.log(`SMS sent to ${user.phone}, SID: ${message.sid}`);
}

module.exports = { sendSMS };