import Joi from 'joi';
import CourtSession from '../models/CourtSession.js';
import { User } from '../models/User.js';

const createSchema = Joi.object({
  court: Joi.string().valid('basketball', 'football', 'tennis').required(),
  date: Joi.date().iso().required(),
  hour: Joi.number().integer().min(0).max(23).required()
});

export async function listSessions(req, res, next) {
  try {
    const { court, date } = req.query;
    const day = date ? new Date(date) : new Date();
    const startOfDay = new Date(day.getFullYear(), day.getMonth(), day.getDate());
    const endOfDay = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);

    const filter = { start: { $gte: startOfDay, $lt: endOfDay } };
    if (court) filter.court = court;

    const sessions = await CourtSession.find(filter).sort({ court: 1, start: 1 }).lean();
    res.json({ sessions });
  } catch (err) { next(err); }
}

export async function ensureSessions(req, res, next) {
  try {
    // Ensure sessions exist for a given day for all courts each hour
    const { date } = req.query;
    const day = date ? new Date(date) : new Date();
    const startOfDay = new Date(day.getFullYear(), day.getMonth(), day.getDate());
    const courts = ['basketball', 'football', 'tennis'];
    const bulk = [];
    for (let h = 0; h <= 23; h++) { // full 24 hours
      for (const c of courts) {
        const start = new Date(startOfDay);
        start.setHours(h, 0, 0, 0);
        bulk.push({ updateOne: { filter: { court: c, start }, update: { $setOnInsert: { court: c, start, durationMinutes: 60, isBooked: false } }, upsert: true } });
      }
    }
    if (bulk.length) await CourtSession.bulkWrite(bulk);
    res.json({ ok: true });
  } catch (err) { next(err); }
}

export async function createSession(req, res, next) {
  try {
    const { value, error } = createSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });
    const start = new Date(value.date);
    start.setHours(value.hour, 0, 0, 0);
    const session = await CourtSession.create({ court: value.court, start, durationMinutes: 60 });
    res.status(201).json(session);
  } catch (err) { next(err); }
}

export async function bookSession(req, res, next) {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    // Only students can book courts
    if (userRole !== 'student') {
      return res.status(403).json({ message: 'Only students can book courts' });
    }

    // Get user information to populate name and GUC ID
    const user = await User.findById(userId).select('firstName lastName studentOrStaffId');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.studentOrStaffId) {
      return res.status(400).json({ message: 'Student GUC ID is required to book a court' });
    }

    const session = await CourtSession.findById(id);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    if (session.isBooked) return res.status(409).json({ message: 'Session already booked' });

    // Build student name from firstName and lastName, or use name field
    const studentName = user.firstName && user.lastName
      ? `${user.firstName} ${user.lastName}`.trim()
      : user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Unknown';

    session.isBooked = true;
    session.bookedBy = userId;
    session.studentName = studentName;
    session.studentGucId = user.studentOrStaffId;
    await session.save();
    res.json(session);
  } catch (err) { next(err); }
}

export async function cancelBooking(req, res, next) {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const session = await CourtSession.findById(id);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    if (!session.isBooked || String(session.bookedBy) !== String(userId)) {
      return res.status(403).json({ message: 'Not allowed to cancel this booking' });
    }
    session.isBooked = false;
    session.bookedBy = undefined;
    session.studentName = undefined;
    session.studentGucId = undefined;
    await session.save();
    res.json(session);
  } catch (err) { next(err); }
}


