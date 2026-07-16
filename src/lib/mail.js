import nodemailer from 'nodemailer';

/**
 * Global Mail Utility
 * 
 * Configures the Nodemailer transporter using SMTP credentials from the environment.
 * If credentials are not provided, it will gracefully fallback and print the email
 * content to the console, which is useful for local development and testing.
 */
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.ethereal.email',
  port: process.env.SMTP_PORT || 587,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/**
 * Sends an email using the global transporter.
 * 
 * @param {Object} options 
 * @param {string} options.to - Recipient email address
 * @param {string} options.subject - Email subject line
 * @param {string} options.text - Plain text body
 * @param {string} options.html - HTML body
 * @returns {Promise<boolean>} - Returns true if email was sent or simulated successfully
 */
export async function sendMail({ to, subject, text, html }) {
  try {
    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || '"Managefy" <noreply@managefy.com>',
        to,
        subject,
        text,
        html,
      });
      return true;
    } else {
      console.warn('⚠️ SMTP credentials not found in .env! Simulating email delivery:');
      console.log('--------------------------------------------------');
      console.log(`To: ${to}`);
      console.log(`Subject: ${subject}`);
      console.log(`Text: ${text}`);
      console.log('--------------------------------------------------');
      return true;
    }
  } catch (error) {
    console.error('Failed to send email:', error);
    return false;
  }
}
