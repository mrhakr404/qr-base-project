const nodemailer = require('nodemailer');
const dns = require('dns').promises;

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

async function sendVerificationEmail(to, fullName, token) {
  const verifyUrl = `http://localhost:3000/verify-email/${token}`;

  await transporter.sendMail({
    from: `"RabtaQR" <${process.env.EMAIL_USER}>`,
    to,
    subject: 'Apna RabtaQR account verify karein',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color:#1E1533;">
        <h2 style="color:#180B33;">Assalam-o-Alaikum ${fullName},</h2>
        <p>RabtaQR par register karne ka shukriya. Apna account activate karne ke liye neeche diye gaye button par click karein:</p>
        <p style="text-align:center;">
          <a href="${verifyUrl}" style="display:inline-block;background:#8F3CFC;color:#ffffff;padding:12px 30px;border-radius:999px;text-decoration:none;font-weight:600;">
            Email Verify Karein
          </a>
        </p>
        <p style="color:#888;font-size:13px;">Ye link 24 ghante ke liye valid hai. Agar aapne registration nahi ki thi, is email ko nazar-andaz kar dein.</p>
        <p style="color:#aaa;font-size:11px;word-break:break-all;">Ya ye link browser mein paste karein:<br/>${verifyUrl}</p>
      </div>
    `,
  });
}

async function isValidEmailDomain(email) {
  const domain = email.split('@')[1];
  if (!domain) return false;
  try {
    const records = await dns.resolveMx(domain);
    return Array.isArray(records) && records.length > 0;
  } catch (err) {
    return false;
  }
}

module.exports = { sendVerificationEmail, isValidEmailDomain };
