import nodemailer from 'nodemailer';

// Create reusable transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASSWORD,
  },
});

export async function sendVerificationEmail(
  email: string,
  name: string,
  verificationLink: string
): Promise<void> {
  try {
    const mailOptions = {
      from: `KLEAR SPEND <${process.env.GMAIL_USER}>`,
      to: email,
      subject: '🎯 Verify Your KLEAR SPEND Account',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .logo { font-size: 28px; font-weight: 700; color: #0C63E4; }
            .content { background: #f8f9fa; padding: 30px; border-radius: 12px; }
            .button { 
              display: inline-block; 
              background: #0C63E4; 
              color: white; 
              padding: 12px 32px; 
              border-radius: 8px; 
              text-decoration: none; 
              margin: 20px 0;
              font-weight: 600;
            }
            .footer { text-align: center; color: #666; margin-top: 30px; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">KLEAR SPEND</div>
              <p style="color: #666; margin-top: 5px;">Financial clarity, simplified.</p>
            </div>
            
            <div class="content">
              <p>Hi ${name},</p>
              <p>Welcome to <strong>KLEAR SPEND</strong>! We're excited to have you join our community of conscious spenders.</p>
              <p>To complete your account setup and start tracking your finances manually, please verify your email address:</p>
              
              <div style="text-align: center;">
                <a href="${verificationLink}" class="button">Verify Email Address</a>
              </div>
              
              <p style="font-size: 14px; color: #999;">Or copy and paste this link in your browser:</p>
              <p style="font-size: 12px; word-break: break-all; color: #0C63E4;">${verificationLink}</p>
              
              <p style="margin-top: 20px; font-size: 14px;">This link will expire in 24 hours.</p>
              <p style="margin-top: 20px; color: #666;">If you didn't create this account, please ignore this email.</p>
            </div>
            
            <div class="footer">
              <p>© 2024 KLEAR SPEND. All rights reserved.</p>
              <p>We're committed to protecting your financial privacy.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Verification email sent to ${email}`);
  } catch (error) {
    console.error('❌ Error sending email:', error);
    throw new Error('Failed to send verification email');
  }
}

export async function sendWelcomeEmail(
  email: string,
  name: string
): Promise<void> {
  try {
    const mailOptions = {
      from: `KLEAR SPEND <${process.env.GMAIL_USER}>`,
      to: email,
      subject: '🎉 Welcome to KLEAR SPEND!',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .logo { font-size: 28px; font-weight: 700; color: #0C63E4; }
            .content { background: #f8f9fa; padding: 30px; border-radius: 12px; }
            .footer { text-align: center; color: #666; margin-top: 30px; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">KLEAR SPEND</div>
            </div>
            
            <div class="content">
              <p>Hey ${name},</p>
              <p>Your account is all set! You're now ready to take control of your finances with <strong>KLEAR SPEND</strong>.</p>
              <p><strong>Quick tips to get started:</strong></p>
              <ul>
                <li>📝 Log your first transaction manually (no automation required)</li>
                <li>📊 View insights about your spending patterns</li>
                <li>🎯 Set savings goals and track progress</li>
                <li>📄 Export your monthly "Spend DNA" report</li>
              </ul>
              <p>Happy tracking!</p>
            </div>
            
            <div class="footer">
              <p>© 2024 KLEAR SPEND. Financial clarity, simplified.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Welcome email sent to ${email}`);
  } catch (error) {
    console.error('❌ Error sending email:', error);
    throw new Error('Failed to send welcome email');
  }
}
