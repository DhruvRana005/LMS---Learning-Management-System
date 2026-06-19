import nodemailer from "nodemailer";

const smtpHost = process.env.SMTP_HOST || "smtp.gmail.com";
const smtpPort = parseInt(process.env.SMTP_PORT || "587", 10);
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;

export const transporter = nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort,
  secure: smtpPort === 465, // true for 465, false for other ports
  auth: smtpUser && smtpPass ? {
    user: smtpUser,
    pass: smtpPass,
  } : undefined,
});

interface SendEmailParams {
  to: string | string[];
  subject: string;
  html: string;
  from?: string;
}

export async function sendEmail({ to, subject, html, from }: SendEmailParams) {
  if (!smtpUser || !smtpPass) {
    console.warn("[SMTP_WARN]: SMTP credentials not fully configured in environment.");
    return { error: new Error("SMTP credentials not configured. Please set SMTP_USER and SMTP_PASS.") };
  }

  try {
    const info = await transporter.sendMail({
      from: from || `LMS Security <${smtpUser}>`,
      to: Array.isArray(to) ? to.join(", ") : to,
      subject,
      html,
    });
    return { data: info, error: null };
  } catch (error: any) {
    console.error("[SMTP_ERROR]: Failed to dispatch mail:", error);
    return { error };
  }
}
