import nodemailer from "nodemailer"

// Configure transport from environment variables
// Required:
//  - SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM
// Optional:
//  - SMTP_SECURE ("true" uses TLS on port 465)

const host = process.env.SMTP_HOST
const port = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : undefined
const user = process.env.SMTP_USER
const pass = process.env.SMTP_PASS
const from = process.env.SMTP_FROM
const secure = process.env.SMTP_SECURE === "true" // e.g., true for port 465

if (!host || !port || !user || !pass || !from) {
  // Don't throw at import-time to allow build in environments without SMTP.
  // Functions below will throw a clear error if used without proper config.
}

function getTransport() {
  if (!host || !port || !user || !pass) {
    throw new Error("SMTP is not configured. Please set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM.")
  }
  return nodemailer.createTransport({ host, port, secure, auth: { user, pass } })
}

export async function sendResetEmail(to: string, resetLink: string) {
  const transporter = getTransport()
  await transporter.sendMail({
    from: from!,
    to,
    subject: "Reset your password",
    text: `You requested a password reset. Click the link to continue: ${resetLink}\nIf you didn't request this, ignore this email.`,
    html: `
      <p>You requested a password reset.</p>
      <p><a href="${resetLink}">Click here to reset your password</a></p>
      <p>If you didn't request this, you can ignore this email.</p>
    `,
  })
}

export async function sendResetCodeEmail(to: string, code: string) {
  const transporter = getTransport()
  await transporter.sendMail({
    from: from!,
    to,
    subject: "Your password reset code",
    text: `Your password reset code is: ${code}. It expires in 30 minutes.`,
    html: `
      <p>Your password reset code is:</p>
      <p style="font-size:24px; font-weight:700; letter-spacing:3px;">${code}</p>
      <p>This code expires in 30 minutes.</p>
    `,
  })
}

export async function sendVerificationEmail(to: string, verificationLink: string) {
  const transporter = getTransport()
  await transporter.sendMail({
    from: from!,
    to,
    subject: "Verify your email",
    text: `Welcome! Please verify your email to continue registration: ${verificationLink}\nIf you didn't request this, ignore this email.`,
    html: `
      <p>Welcome! Please verify your email to continue registration.</p>
      <p><a href="${verificationLink}">Click here to verify your email</a></p>
      <p>If you didn't request this, you can ignore this email.</p>
    `,
  })
}

export async function sendVerificationCodeEmail(to: string, code: string) {
  const transporter = getTransport()
  await transporter.sendMail({
    from: from!,
    to,
    subject: "Your verification code",
    text: `Your verification code is: ${code}. It expires in 30 minutes.`,
    html: `
      <p>Your verification code is:</p>
      <p style="font-size:24px; font-weight:700; letter-spacing:3px;">${code}</p>
      <p>This code expires in 30 minutes.</p>
    `,
  })
}
