import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import { User } from '../models/User.js';
import Notification from '../models/Notification.js';
import { createNotification } from '../controllers/notificationController.js';

const DEFAULT_INTERVAL_MINUTES = 15; // Check every 15 minutes

async function hasReminderBeenSent(registrationId, reminderType) {
  // Check if we've already sent this reminder by looking for existing notification
  const existing = await Notification.findOne({
    type: 'event_reminder',
    'metadata.registrationId': registrationId,
    'metadata.reminderType': reminderType
  });
  return !!existing;
}

async function sendEventReminder({ event, registration, reminderType }) {
  // Check if already sent using database
  const alreadySent = await hasReminderBeenSent(registration._id.toString(), reminderType);
  if (alreadySent) {
    console.log('[reminders] Skipping already sent reminder:', {
      registrationId: registration._id.toString(),
      reminderType
    });
    return false;
  }

  // Find user by email or universityId - try multiple approaches
  let user = await User.findOne({ 
    $or: [
      { email: registration.email.toLowerCase().trim() },
      { email: registration.email.trim() }, // Try without lowercase too
      { studentOrStaffId: registration.universityId?.trim() }
    ]
  }).select('_id email studentOrStaffId');

  if (!user) {
    console.log('[reminders] User not found for registration:', {
      registrationId: registration._id.toString(),
      email: registration.email,
      universityId: registration.universityId,
      reminderType
    });
    // Don't mark as sent if user not found - we want to retry
    return false;
  }

  console.log('[reminders] Sending reminder:', {
    reminderType,
    eventTitle: event.title,
    userId: user._id.toString(),
    registrationId: registration._id.toString()
  });

  const timeText = reminderType === '1day' ? '1 day' : '1 hour';
  const eventDate = new Date(event.startDate).toLocaleString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  try {
    await createNotification([user._id], {
      type: 'event_reminder',
      title: `Event Reminder: ${event.title}`,
      message: `Reminder: "${event.title}" starts in ${timeText}. Event starts on ${eventDate} at ${event.location || 'TBA'}.`,
      link: `/events/${event._id}`,
      metadata: {
        eventId: event._id,
        eventType: event.type,
        reminderType,
        registrationId: registration._id.toString()
      }
    });

    console.log('[reminders] Successfully sent reminder:', {
      reminderType,
      eventTitle: event.title,
      userId: user._id.toString()
    });
    
    return true;
  } catch (err) {
    console.error('[reminders] Error creating notification:', err);
    throw err;
  }
}

export async function processEventReminders() {
  const now = new Date();
  
  // Calculate time windows - use wider windows to ensure we catch events
  // 1-day reminder: events starting between 23 hours and 25 hours from now
  const oneDayWindowStart = new Date(now.getTime() + 23 * 60 * 60 * 1000); // 23 hours from now
  const oneDayWindowEnd = new Date(now.getTime() + 25 * 60 * 60 * 1000); // 25 hours from now
  
  // 1-hour reminder: events starting between 50 minutes and 70 minutes from now
  const oneHourWindowStart = new Date(now.getTime() + 50 * 60 * 1000); // 50 minutes from now
  const oneHourWindowEnd = new Date(now.getTime() + 70 * 60 * 1000); // 70 minutes from now

  console.log('[reminders] Checking reminders at', now.toISOString());
  console.log('[reminders] 1-day window:', oneDayWindowStart.toISOString(), 'to', oneDayWindowEnd.toISOString());
  console.log('[reminders] 1-hour window:', oneHourWindowStart.toISOString(), 'to', oneHourWindowEnd.toISOString());

  // Find events starting in the 1-day window
  const eventsOneDay = await Event.find({
    startDate: {
      $gte: oneDayWindowStart,
      $lte: oneDayWindowEnd
    },
    status: { $ne: 'cancelled' },
    archived: { $ne: true }
  })
    .select('_id title type startDate location')
    .lean();

  // Find events starting in the 1-hour window
  const eventsOneHour = await Event.find({
    startDate: {
      $gte: oneHourWindowStart,
      $lte: oneHourWindowEnd
    },
    status: { $ne: 'cancelled' },
    archived: { $ne: true }
  })
    .select('_id title type startDate location')
    .lean();

  console.log('[reminders] Found', eventsOneDay.length, 'events for 1-day reminders');
  console.log('[reminders] Found', eventsOneHour.length, 'events for 1-hour reminders');

  let processed = 0;

  // Process 1-day reminders
  if (eventsOneDay.length > 0) {
    const eventIds = eventsOneDay.map(e => e._id);
    const registrations = await Registration.find({
      event: { $in: eventIds }
    }).lean();

    console.log('[reminders] Found', registrations.length, 'registrations for 1-day reminders');

    const eventsMap = new Map(eventsOneDay.map(e => [e._id.toString(), e]));

    for (const registration of registrations) {
      const event = eventsMap.get(registration.event.toString());
      if (!event) {
        console.log('[reminders] Event not found for registration:', registration.event.toString());
        continue;
      }

      try {
        const sent = await sendEventReminder({
          event,
          registration,
          reminderType: '1day'
        });
        if (sent) processed++;
      } catch (err) {
        console.error('[reminders] Failed to send 1-day reminder', {
          registrationId: registration._id.toString(),
          eventId: registration.event.toString(),
          error: err.message,
          stack: err.stack
        });
      }
    }
  }

  // Process 1-hour reminders
  if (eventsOneHour.length > 0) {
    const eventIds = eventsOneHour.map(e => e._id);
    const registrations = await Registration.find({
      event: { $in: eventIds }
    }).lean();

    console.log('[reminders] Found', registrations.length, 'registrations for 1-hour reminders');

    const eventsMap = new Map(eventsOneHour.map(e => [e._id.toString(), e]));

    for (const registration of registrations) {
      const event = eventsMap.get(registration.event.toString());
      if (!event) {
        console.log('[reminders] Event not found for registration:', registration.event.toString());
        continue;
      }

      try {
        const sent = await sendEventReminder({
          event,
          registration,
          reminderType: '1hour'
        });
        if (sent) processed++;
      } catch (err) {
        console.error('[reminders] Failed to send 1-hour reminder', {
          registrationId: registration._id.toString(),
          eventId: registration.event.toString(),
          error: err.message,
          stack: err.stack
        });
      }
    }
  }

  if (processed > 0) {
    console.log(`[reminders] Processed ${processed} event reminders`);
  }

  return { processed };
}

export function startEventReminderJob() {
  const intervalMinutes = Number(process.env.EVENT_REMINDER_JOB_INTERVAL_MINUTES || DEFAULT_INTERVAL_MINUTES);
  console.log(`[reminders] Job started. Interval: ${intervalMinutes} minutes`);

  const runJob = () => {
    processEventReminders().catch(err => {
      console.error('[reminders] Job failed', err);
    });
  };

  // Run immediately on start
  runJob();
  // Then run at intervals
  setInterval(runJob, Math.max(intervalMinutes, 5) * 60 * 1000);
}

