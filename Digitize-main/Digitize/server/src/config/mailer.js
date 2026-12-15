import nodemailer from 'nodemailer';

export async function sendMail({ to, subject, html, attachments }) {
  try {
    // Create Gmail transporter using environment variables
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    console.log('Sending email via Gmail SMTP...');
    
    const info = await transporter.sendMail({
      from: process.env.MAIL_FROM,
      to,
      subject,
      html,
      attachments
    });
    
    console.log(`Email sent successfully to ${to}`);
    console.log('Message ID:', info.messageId);
    return info;
    
  } catch (error) {
    console.error('Failed to send email:', error);
    throw error;
  }
}
