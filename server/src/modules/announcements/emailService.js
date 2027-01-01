const { EmailLog } = require('../../db/models');

async function sendViaBrevo({ toEmail, subject, body, env }) {
  const response = await globalThis.fetch(
    'https://api.brevo.com/v3/smtp/email',
    {
      method: 'POST',
      headers: {
        'api-key': env.BREVO_API_KEY,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: { email: env.MAIL_FROM },
        to: [{ email: toEmail }],
        subject,
        textContent: body,
      }),
    },
  );
  if (!response.ok) {
    throw new Error(`Email provider responded with HTTP ${response.status}`);
  }
}

async function sendEmail({
  userId = null,
  toEmail,
  subject,
  body,
  env = process.env,
}) {
  let status = 'skipped';
  let error = null;

  if (env.BREVO_API_KEY && env.MAIL_FROM) {
    try {
      await sendViaBrevo({ toEmail, subject, body, env });
      status = 'sent';
    } catch (reason) {
      status = 'failed';
      error = String(reason?.message ?? 'Email delivery failed').slice(0, 500);
    }
  } else {
    error = 'Email provider not configured';
  }

  try {
    return await EmailLog.create({
      user_id: userId,
      to_email: toEmail,
      subject,
      status,
      error,
    });
  } catch {
    return null;
  }
}

module.exports = { sendEmail };
