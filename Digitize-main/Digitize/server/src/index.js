import dotenv from 'dotenv';
dotenv.config();
import app from './app.js';
import { connectDB } from './config/db.js';
import { startWorkshopCertificateJob } from './jobs/workshopCertificates.js';
import { startEventReminderJob } from './jobs/eventReminders.js';

const PORT = process.env.PORT || 4000;

async function bootstrap() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`);
  });
  if (process.env.ENABLE_CERTIFICATE_JOB !== 'false') {
    startWorkshopCertificateJob();
  } else {
    console.log('[certificates] Job disabled via ENABLE_CERTIFICATE_JOB=false');
  }
  
  // Start event reminder job
  if (process.env.ENABLE_EVENT_REMINDER_JOB !== 'false') {
    startEventReminderJob();
  } else {
    console.log('[reminders] Job disabled via ENABLE_EVENT_REMINDER_JOB=false');
  }
}
bootstrap();
