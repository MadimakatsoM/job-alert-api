const nodemailer = require("nodemailer");

async function sendEmail(user, job) {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: user.email,
    subject: ` New Job Alert: ${job.title} at ${job.company}`,
    html: `
      <h2>Hi ${user.name},</h2>
      <p>A new job matching your profile was found:</p>
      <hr/>
      <h3>${job.title}</h3>
      <p><strong>Company:</strong> ${job.company}</p>
      <p><strong>Location:</strong> ${job.location || "Not specified"}</p>
      <p><strong>Description:</strong> ${job.description || "N/A"}</p>
      ${job.url ? `<a href="${job.url}">View Job</a>` : ""}
      <hr/>
      <p>Good luck! </p>
    `,
  };

  await transporter.sendMail(mailOptions);
  console.log(`Email sent to ${user.email} for job: ${job.title}`);
}

module.exports = { sendEmail };
