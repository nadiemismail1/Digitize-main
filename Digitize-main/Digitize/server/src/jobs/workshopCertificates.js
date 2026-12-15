import crypto from 'crypto';
import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import { User } from '../models/User.js';
import { sendMail } from '../config/mailer.js';
import { createNotification } from '../controllers/notificationController.js';

const DEFAULT_BATCH_SIZE = 25;
const DEFAULT_INTERVAL_MINUTES = 60;

function buildCertificateHtml({ event, registration, certificateCode }) {
  const endDate = new Date(event.endDate);
  const formattedEndDate = endDate.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return `
    <div style="font-family: Arial, sans-serif; color: #111; line-height: 1.6;">
      <h2 style="text-align:center;color:#1d4ed8;">Certificate of Attendance</h2>
      <p>Dear ${registration.name},</p>
      <p>
        Thank you for participating in <strong>${event.title}</strong>.
        This email confirms that you successfully attended the workshop that concluded on <strong>${formattedEndDate}</strong>.
      </p>
      <div style="border:1px solid #d1d5db;border-radius:12px;padding:16px;margin:24px 0;background:#f8fafc;">
        <p style="margin:0;font-size:14px;color:#475569;">Attendee</p>
        <p style="margin:4px 0 16px;font-size:18px;font-weight:600;">${registration.name}</p>
        <p style="margin:0;font-size:14px;color:#475569;">Workshop</p>
        <p style="margin:4px 0 16px;font-size:16px;font-weight:600;">${event.title}</p>
        <p style="margin:0;font-size:14px;color:#475569;">Location</p>
        <p style="margin:4px 0 16px;font-size:16px;">${event.location || 'GUC Campus'}</p>
        <p style="margin:0;font-size:14px;color:#475569;">Certificate ID</p>
        <p style="margin:4px 0;font-size:15px;font-weight:600;letter-spacing:0.05em;">${certificateCode}</p>
      </div>
      <p>
        Keep this certificate ID for your records. You can present this email whenever proof of attendance is required.
      </p>
      <p style="margin-top:32px;">Regards,<br/><strong>GUC Events Office</strong></p>
    </div>
  `;
}

async function sendCertificate({ event, registration }) {
  const certificateCode = registration.certificateCode || crypto.randomBytes(8).toString('hex').toUpperCase();

  await sendMail({
    to: registration.email,
    subject: `Workshop Certificate - ${event.title}`,
    html: buildCertificateHtml({ event, registration, certificateCode })
  });

  await Registration.updateOne(
    { _id: registration._id },
    { $set: { certificateSentAt: new Date(), certificateCode } }
  );

  const attendee = await User.findOne({ email: registration.email.toLowerCase() }).select('_id');
  if (attendee) {
    await createNotification([attendee._id], {
      type: 'event_updated',
      title: 'Workshop Certificate Available',
      message: `Your attendance certificate for "${event.title}" is ready. Check your email for the details.`,
      link: '/my-registrations',
      metadata: {
        eventId: event._id,
        certificateCode
      }
    });
  }

  return certificateCode;
}

export async function processWorkshopCertificates(batchSize = DEFAULT_BATCH_SIZE) {
  const now = new Date();

  const eligibleEvents = await Event.find({
    type: 'workshop',
    endDate: { $lt: now },
    status: { $ne: 'cancelled' }
  })
    .select('_id title endDate location professorName')
    .lean();

  if (!eligibleEvents.length) {
    return { processed: 0 };
  }

  const eventsById = new Map(eligibleEvents.map(event => [event._id.toString(), event]));

  const registrations = await Registration.find({
    event: { $in: eligibleEvents.map(event => event._id) },
    certificateSentAt: { $exists: false }
  })
    .limit(batchSize)
    .lean();

  if (!registrations.length) {
    return { processed: 0 };
  }

  let processed = 0;
  for (const registration of registrations) {
    const event = eventsById.get(registration.event.toString());
    if (!event) continue;

    try {
      await sendCertificate({ event, registration });
      processed += 1;
    } catch (err) {
      console.error('[certificates] Failed to send certificate', {
        registrationId: registration._id.toString(),
        eventId: registration.event.toString(),
        error: err.message
      });
    }
  }

  console.log(`[certificates] Processed ${processed} certificates`);
  return { processed };
}

export function startWorkshopCertificateJob() {
  const intervalMinutes = Number(process.env.CERTIFICATE_JOB_INTERVAL_MINUTES || DEFAULT_INTERVAL_MINUTES);
  console.log(`[certificates] Job started. Interval: ${intervalMinutes} minutes`);

  const runJob = () => {
    processWorkshopCertificates().catch(err => {
      console.error('[certificates] Job failed', err);
    });
  };

  runJob();
  setInterval(runJob, Math.max(intervalMinutes, 5) * 60 * 1000);
}

