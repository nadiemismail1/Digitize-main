const escapeHtml = (value = '') =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export function feedbackWarningTemplate({ authorName, eventTitle, rating, comment, reason }) {
  const safeReason = reason ? escapeHtml(reason) : '';
  const reasonText = safeReason ? `Reason provided: ${safeReason}` : 'Please review our community guidelines before submitting future feedback.';
  const safeComment = comment ? escapeHtml(comment) : null;
  const safeAuthor = authorName ? escapeHtml(authorName) : 'there';
  const safeEventTitle = eventTitle ? escapeHtml(eventTitle) : 'the event';

  return `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111">
      <h2 style="color:#0f172a;">Event Feedback Update</h2>
      <p>Hi ${safeAuthor},</p>
      <p>
        Your recent feedback for <strong>${safeEventTitle}</strong> was removed by the campus events team because it did not align with our moderation guidelines.
      </p>
      <p style="background:#f8fafc;padding:12px;border-radius:8px;border:1px solid #e2e8f0;">
        <strong>Your submission</strong><br/>
        Rating: ${rating ?? 'N/A'} / 5<br/>
        Comment: ${safeComment ?? '<em>No comment provided</em>'}
      </p>
      <p>${reasonText}</p>
      <p>
        If you believe this was a mistake or would like to appeal, please reply to this email with additional context.
      </p>
      <p>Thank you for helping us keep the Digitize community safe and constructive.</p>
      <p style="margin-top:24px;">— Digitize Events Team</p>
    </div>
  `;
}
