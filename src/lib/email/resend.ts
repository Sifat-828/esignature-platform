import { Resend } from "resend";
import { EmailData } from "@/types";

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM_EMAIL = process.env.FROM_EMAIL || "noreply@yourcompany.com";
const FROM_NAME = process.env.FROM_NAME || "E-Signature Platform";

export async function sendEmail(data: EmailData): Promise<{ success: boolean; error?: string }> {
  try {
    const { to, subject, html, from } = data;

    const result = await resend.emails.send({
      from: from || `${FROM_NAME} <${FROM_EMAIL}>`,
      to,
      subject,
      html,
    });

    if (result.error) {
      console.error("Email send error:", result.error);
      return { success: false, error: result.error.message };
    }

    return { success: true };
  } catch (error) {
    console.error("Email send error:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Unknown error" 
    };
  }
}

export function generateAgreementInvitationEmail(
  clientName: string,
  agreementTitle: string,
  signatureLink: string,
  companyName: string,
  companyLogo?: string,
  customMessage?: string,
  adminEmailSignature?: string
): string {
  const defaultMessage = `You have been sent an agreement to review and sign electronically. Please click the button below to access your agreement.`;
  
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Agreement Ready for Signature</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { text-align: center; margin-bottom: 30px; }
    .logo { max-width: 200px; height: auto; }
    .content { background: #f9fafb; padding: 30px; border-radius: 8px; }
    .button { display: inline-block; background: #3B82F6; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 20px 0; }
    .button:hover { background: #2563EB; }
    .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #6B7280; }
    .signature { margin-top: 30px; padding-top: 20px; border-top: 1px solid #E5E7EB; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      ${companyLogo ? `<img src="${companyLogo}" alt="${companyName}" class="logo">` : `<h1>${companyName}</h1>`}
    </div>
    
    <div class="content">
      <h2>Hello ${clientName},</h2>
      
      <p>${customMessage || defaultMessage}</p>
      
      <p><strong>Agreement:</strong> ${agreementTitle}</p>
      
      <div style="text-align: center;">
        <a href="${signatureLink}" class="button">Review & Sign Agreement</a>
      </div>
      
      <p style="font-size: 14px; color: #6B7280;">
        Or copy and paste this link into your browser:<br>
        <a href="${signatureLink}" style="color: #3B82F6;">${signatureLink}</a>
      </p>
      
      <p style="font-size: 14px; color: #6B7280; margin-top: 20px;">
        This secure link is unique to you. Please do not share it with others.
      </p>
    </div>
    
    <div class="footer">
      <p>This email was sent by ${companyName} E-Signature Platform.</p>
      
      ${adminEmailSignature ? `<div class="signature">${adminEmailSignature}</div>` : ""}
    </div>
  </div>
</body>
</html>
  `;
}

export function generateSignatureConfirmationEmail(
  clientName: string,
  agreementTitle: string,
  signedPdfUrl: string,
  companyName: string,
  companyLogo?: string,
  signatureDate: string = new Date().toLocaleString()
): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Agreement Signed Successfully</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { text-align: center; margin-bottom: 30px; }
    .logo { max-width: 200px; height: auto; }
    .success-icon { font-size: 64px; color: #10B981; text-align: center; margin-bottom: 20px; }
    .content { background: #f9fafb; padding: 30px; border-radius: 8px; text-align: center; }
    .button { display: inline-block; background: #10B981; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 20px 0; }
    .button:hover { background: #059669; }
    .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #6B7280; }
    .details { background: white; padding: 20px; border-radius: 6px; margin-top: 20px; text-align: left; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      ${companyLogo ? `<img src="${companyLogo}" alt="${companyName}" class="logo">` : `<h1>${companyName}</h1>`}
    </div>
    
    <div class="content">
      <div class="success-icon">✓</div>
      
      <h2>Agreement Signed Successfully!</h2>
      
      <p>Hello ${clientName},</p>
      
      <p>Your agreement has been successfully signed and is now complete.</p>
      
      <div class="details">
        <p><strong>Agreement:</strong> ${agreementTitle}</p>
        <p><strong>Signed on:</strong> ${signatureDate}</p>
      </div>
      
      <div style="text-align: center;">
        <a href="${signedPdfUrl}" class="button">Download Signed PDF</a>
      </div>
      
      <p style="font-size: 14px; color: #6B7280; margin-top: 20px;">
        Please keep this email for your records. You can download your signed agreement using the button above.
      </p>
    </div>
    
    <div class="footer">
      <p>Thank you for using ${companyName} E-Signature Platform.</p>
      <p>This is an automated message. Please do not reply to this email.</p>
    </div>
  </div>
</body>
</html>
  `;
}

export function generateReminderEmail(
  clientName: string,
  agreementTitle: string,
  signatureLink: string,
  companyName: string,
  companyLogo?: string,
  daysRemaining?: number
): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reminder: Agreement Pending Signature</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { text-align: center; margin-bottom: 30px; }
    .logo { max-width: 200px; height: auto; }
    .content { background: #f9fafb; padding: 30px; border-radius: 8px; }
    .button { display: inline-block; background: #F59E0B; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 20px 0; }
    .button:hover { background: #D97706; }
    .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #6B7280; }
    .reminder-badge { display: inline-block; background: #FEF3C7; color: #92400E; padding: 8px 16px; border-radius: 20px; font-size: 14px; font-weight: 600; margin-bottom: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      ${companyLogo ? `<img src="${companyLogo}" alt="${companyName}" class="logo">` : `<h1>${companyName}</h1>`}
    </div>
    
    <div class="content">
      <div style="text-align: center;">
        <span class="reminder-badge">⏰ Reminder</span>
      </div>
      
      <h2>Hello ${clientName},</h2>
      
      <p>This is a friendly reminder that you have an agreement waiting for your signature.</p>
      
      <p><strong>Agreement:</strong> ${agreementTitle}</p>
      
      ${daysRemaining ? `<p style="color: #DC2626; font-weight: 600;">⏳ ${daysRemaining} day${daysRemaining > 1 ? 's' : ''} remaining to sign</p>` : ""}
      
      <div style="text-align: center;">
        <a href="${signatureLink}" class="button">Sign Agreement Now</a>
      </div>
      
      <p style="font-size: 14px; color: #6B7280;">
        Or copy and paste this link into your browser:<br>
        <a href="${signatureLink}" style="color: #3B82F6;">${signatureLink}</a>
      </p>
    </div>
    
    <div class="footer">
      <p>This email was sent by ${companyName} E-Signature Platform.</p>
      <p>If you have already signed this agreement, please disregard this reminder.</p>
    </div>
  </div>
</body>
</html>
  `;
}
