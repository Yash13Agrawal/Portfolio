const nodemailer = require('nodemailer');
const dns = require('dns');
require('dotenv').config();

if (dns.setDefaultResultOrder) {
  dns.setDefaultResultOrder('ipv4first');
}

function customIpv4Lookup(hostname, options, callback) {
  return dns.lookup(hostname, { family: 4 }, callback);
}

const TARGET_EMAIL = process.env.ADMIN_EMAIL || 'yashagrawal13032004@gmail.com';

function createTransporter() {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = parseInt(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS ? process.env.SMTP_PASS.replace(/\s+/g, '') : '';

  if (!user || !pass) {
    return null;
  }

  // Use built-in Gmail service driver when host is Gmail for optimal cloud transport on Render
  if (host.includes('gmail') || process.env.SMTP_SERVICE === 'gmail') {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
      lookup: customIpv4Lookup,
      tls: { rejectUnauthorized: false },
      connectionTimeout: 20000,
      greetingTimeout: 20000,
      socketTimeout: 20000
    });
  }

  return nodemailer.createTransport({
    host: host,
    port: port,
    secure: port === 465,
    lookup: customIpv4Lookup, // Force Nodemailer socket to resolve IPv4 addresses
    auth: { user, pass },
    tls: { rejectUnauthorized: false },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 10000
  });
}

/**
 * Send an email notification when a new contact message is received
 */
async function sendContactNotification({ name, email, subject, message }) {
  const timeStr = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  const htmlContent = `
    <div style="background-color: #070714; color: #f1f5f9; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 24px; border-radius: 12px; max-width: 600px; margin: 0 auto; border: 1px solid rgba(167, 139, 250, 0.2);">
      <div style="border-bottom: 2px solid #a78bfa; padding-bottom: 12px; margin-bottom: 20px;">
        <h2 style="color: #a78bfa; margin: 0; font-size: 1.4rem;">⚡ New Portfolio Inquiry</h2>
        <p style="color: #94a3b8; margin: 4px 0 0 0; font-size: 0.88rem;">Received via Yash Agrawal Portfolio Contact Form</p>
      </div>

      <div style="background: rgba(255,255,255,0.04); padding: 16px; border-radius: 8px; margin-bottom: 20px;">
        <p style="margin: 6px 0;"><strong>Sender Name:</strong> ${name || 'Anonymous'}</p>
        <p style="margin: 6px 0;"><strong>Sender Email:</strong> <a href="mailto:${email}" style="color: #38bdf8; text-decoration: none;">${email}</a></p>
        <p style="margin: 6px 0;"><strong>Subject:</strong> ${subject || 'N/A'}</p>
        <p style="margin: 6px 0; color: #94a3b8; font-size: 0.85rem;"><strong>Time:</strong> ${timeStr} IST</p>
      </div>

      <div style="background: rgba(0,0,0,0.3); padding: 16px; border-radius: 8px; border-left: 4px solid #22d3ee; margin-bottom: 24px;">
        <h4 style="color: #22d3ee; margin: 0 0 8px 0; font-size: 0.95rem;">Message Content:</h4>
        <p style="margin: 0; white-space: pre-wrap; line-height: 1.6; color: #e2e8f0;">${message}</p>
      </div>

      <div style="text-align: center; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 16px;">
        <a href="mailto:${email}?subject=Re: ${encodeURIComponent(subject || 'Portfolio Inquiry')}" 
           style="background: linear-gradient(135deg, #a78bfa, #22d3ee); color: #070714; padding: 10px 20px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
          Reply to ${name} ↗
        </a>
      </div>
    </div>
  `;

  // 1. Try Resend HTTPS API (Port 443 — Unblocked on Render)
  if (process.env.RESEND_API_KEY) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: 'Portfolio Contact <onboarding@resend.dev>',
          to: [TARGET_EMAIL],
          reply_to: email,
          subject: `📩 New Portfolio Message: ${subject || 'Inquiry'} (from ${name})`,
          html: htmlContent
        })
      });
      const data = await res.json();
      if (res.ok) {
        console.log('✅ Email notification sent via Resend HTTPS API to', TARGET_EMAIL, 'ID:', data.id);
        return { success: true, messageId: data.id };
      }
      console.warn('⚠️ Resend HTTPS API error:', data);
    } catch (err) {
      console.warn('⚠️ Resend HTTPS API exception:', err.message);
    }
  }

  // 2. Try Brevo HTTPS API (Port 443 — Unblocked on Render)
  if (process.env.BREVO_API_KEY) {
    try {
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': process.env.BREVO_API_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          sender: { name: 'Portfolio Contact Form', email: TARGET_EMAIL },
          to: [{ email: TARGET_EMAIL, name: 'Yash Agrawal' }],
          replyTo: { email, name: name || 'Visitor' },
          subject: `📩 New Portfolio Message: ${subject || 'Inquiry'} (from ${name})`,
          htmlContent: htmlContent
        })
      });
      const data = await res.json();
      if (res.ok) {
        console.log('✅ Email notification sent via Brevo HTTPS API to', TARGET_EMAIL, 'Message ID:', data.messageId);
        return { success: true, messageId: data.messageId };
      }
      console.warn('⚠️ Brevo HTTPS API error:', data);
    } catch (err) {
      console.warn('⚠️ Brevo HTTPS API exception:', err.message);
    }
  }

  // 3. Fallback to Nodemailer SMTP
  const transporter = createTransporter();

  const mailOptions = {
    from: `"Portfolio Contact Form" <${process.env.SMTP_USER || TARGET_EMAIL}>`,
    to: TARGET_EMAIL,
    replyTo: `"${name}" <${email}>`,
    subject: `📩 New Portfolio Message: ${subject || 'Inquiry'} (from ${name})`,
    text: `You received a new message from your portfolio contact form!\n\n` +
      `Name: ${name}\n` +
      `Email: ${email}\n` +
      `Subject: ${subject}\n` +
      `Date: ${timeStr} IST\n\n` +
      `Message:\n${message}\n\n` +
      `---\nReply directly to this email to respond to ${name} (${email}).`,
    html: htmlContent
  };

  if (!transporter) {
    console.log('ℹ️  SMTP credentials not set in .env (SMTP_USER & SMTP_PASS). Email notification logged locally:');
    console.log(`   To: ${TARGET_EMAIL}`);
    console.log(`   From: ${name} (${email})`);
    console.log(`   Subject: ${subject}`);
    return { success: false, mode: 'log', message: 'SMTP credentials missing' };
  }

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email notification sent to', TARGET_EMAIL, 'Message ID:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.warn('⚠️ Could not send email notification:', err.message);
    return { success: false, error: err.message };
  }
}

module.exports = {
  sendContactNotification,
  TARGET_EMAIL
};
