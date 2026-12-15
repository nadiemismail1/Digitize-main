import GymSchedule from '../models/GymSchedule.js';
import GymSessionRegistration from '../models/GymSessionRegistration.js';
import { User } from '../models/User.js';
import Joi from 'joi';
import { sendMail } from '../config/mailer.js';

// Validation schema for gym schedule
const gymScheduleSchema = Joi.object({
  title: Joi.string().min(1).max(100).required(),
  sessionType: Joi.string().valid('yoga', 'pilates', 'aerobics', 'zumba', 'cross_circuit', 'kickboxing').required(),
  description: Joi.string().max(500).allow('').optional(),
  instructor: Joi.object({
    name: Joi.string().min(1).max(100).required(),
    email: Joi.string().email().required(),
    phone: Joi.string().allow('').optional()
  }).required(),
  startTime: Joi.date().required(),
  endTime: Joi.date().min(Joi.ref('startTime')).required(),
  location: Joi.string().valid('Gym Court 1', 'Gym Court 2', 'Gym Court 3').required(),
  maxCapacity: Joi.number().integer().min(1).max(50).required(),
  price: Joi.number().min(0).default(0),
  requirements: Joi.string().max(200).allow('').optional(),
  equipment: Joi.array().items(Joi.string()).default([]),
  difficultyLevel: Joi.string().valid('beginner', 'intermediate', 'advanced', 'all_levels').default('all_levels')
});

const rescheduleSchema = Joi.object({
  startTime: Joi.date().required(),
  endTime: Joi.date().min(Joi.ref('startTime')).required()
});

const formatDateTime = (date) => new Date(date).toUTCString();

async function notifySessionAttendees(session, subjectBuilder, htmlBuilder) {
  const registrations = await GymSessionRegistration.find({ session: session._id }).populate('user', 'email firstName lastName');
  const deliveries = registrations
    .filter((reg) => reg.user?.email)
    .map((reg) => {
      const to = reg.user.email;
      const subject = subjectBuilder(reg.user);
      const html = htmlBuilder(reg.user);
      return sendMail({ to, subject, html });
    });

  if (deliveries.length === 0) return;

  try {
    await Promise.allSettled(deliveries);
  } catch (err) {
    console.error('Failed sending some session notifications', err);
  }
}

// Get gym schedule for a specific month
export const getGymSchedule = async (req, res, next) => {
  try {
    const { year, month, sessionType } = req.query;

    // Default to current month if not provided
    const currentDate = new Date();
    const targetYear = year ? parseInt(year) : currentDate.getFullYear();
    const targetMonth = month ? parseInt(month) - 1 : currentDate.getMonth(); // month is 0-indexed

    // Create date range for the month
    const startDate = new Date(targetYear, targetMonth, 1);
    const endDate = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59);

    // Build query
    const query = {
      startTime: {
        $gte: startDate,
        $lte: endDate
      },
      status: { $ne: 'cancelled' }
    };

    // Remove backend filtering - do everything on frontend
    // if (sessionType) {
    //   query.sessionType = sessionType;
    //   console.log('Filtering by session type:', sessionType);
    // }

    console.log('Querying GymSchedule collection:', GymSchedule.collection.name);
    console.log('Query being used:', JSON.stringify(query, null, 2));

    const sessions = await GymSchedule.find(query)
      .populate('createdBy', 'firstName lastName email')
      .populate('lastModifiedBy', 'firstName lastName email')
      .sort({ startTime: 1 })
      .lean();

    // Get user registrations if user is authenticated
    let userRegistrations = [];
    if (req.user && req.user.id) {
      const registrationIds = sessions.map(s => s._id);
      userRegistrations = await GymSessionRegistration.find({
        session: { $in: registrationIds },
        user: req.user.id
      }).lean();
    }

    // Add registration status to each session
    const sessionsWithRegistrations = sessions.map(session => {
      const isRegistered = userRegistrations.some(reg =>
        String(reg.session) === String(session._id)
      );
      return {
        ...session,
        isRegistered,
        registrationId: isRegistered
          ? userRegistrations.find(reg => String(reg.session) === String(session._id))?._id
          : null
      };
    });

    console.log('Raw sessions from database:', sessionsWithRegistrations.length);
    if (sessions.length > 0) {
      console.log('First session sample:', {
        id: sessions[0]._id,
        title: sessions[0].title,
        sessionType: sessions[0].sessionType,
        startTime: sessions[0].startTime,
        location: sessions[0].location
      });
    }

    // Debug logging
    console.log('Gym schedule query:', {
      year: targetYear,
      month: targetMonth + 1,
      startDate,
      endDate,
      sessionType,
      query,
      sessionsFound: sessions.length
    });

    if (sessionsWithRegistrations.length > 0) {
      console.log('Found sessions:', sessionsWithRegistrations.map(s => ({
        id: s._id,
        title: s.title,
        sessionType: s.sessionType,
        startTime: s.startTime,
        location: s.location
      })));
    }

    res.json({
      sessions: sessionsWithRegistrations,
      month: targetMonth + 1,
      year: targetYear,
      totalSessions: sessionsWithRegistrations.length
    });
  } catch (err) {
    next(err);
  }
};

// Get gym schedule for a specific date range
export const getGymScheduleByDateRange = async (req, res, next) => {
  try {
    const { startDate, endDate, sessionType, location } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'Start date and end date are required' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    // Build query
    const query = {
      startTime: {
        $gte: start,
        $lte: end
      },
      status: { $ne: 'cancelled' }
    };

    if (sessionType) {
      query.sessionType = sessionType;
    }

    if (location) {
      query.location = location;
    }

    const sessions = await GymSchedule.find(query)
      .populate('createdBy', 'firstName lastName email')
      .populate('lastModifiedBy', 'firstName lastName email')
      .sort({ startTime: 1 });

    res.json({
      sessions,
      startDate: start,
      endDate: end,
      totalSessions: sessions.length
    });
  } catch (err) {
    next(err);
  }
};

// Get available session types
export const getSessionTypes = async (req, res, next) => {
  try {
    const sessionTypes = [
      { value: 'yoga', label: 'Yoga', icon: '🧘‍♀️' },
      { value: 'pilates', label: 'Pilates', icon: '🤸‍♀️' },
      { value: 'aerobics', label: 'Aerobics', icon: '💃' },
      { value: 'zumba', label: 'Zumba', icon: '🕺' },
      { value: 'cross_circuit', label: 'Cross Circuit', icon: '🏋️‍♀️' },
      { value: 'kickboxing', label: 'Kickboxing', icon: '🥊' }
    ];

    res.json(sessionTypes);
  } catch (err) {
    next(err);
  }
};

// Get gym locations
export const getGymLocations = async (req, res, next) => {
  try {
    // Fixed, limit locations to the three gym courts
    res.json(['Gym Court 1', 'Gym Court 2', 'Gym Court 3']);
  } catch (err) {
    next(err);
  }
};

// Get session statistics
// Test endpoint to get all sessions (for debugging)
export const getAllSessions = async (req, res, next) => {
  try {
    const sessions = await GymSchedule.find({})
      .populate('createdBy', 'firstName lastName email')
      .sort({ startTime: 1 });

    console.log('All sessions in database:', sessions.length);
    res.json({ sessions, total: sessions.length });
  } catch (err) {
    next(err);
  }
};

export const getSessionStats = async (req, res, next) => {
  try {
    const { year, month } = req.query;

    const currentDate = new Date();
    const targetYear = year ? parseInt(year) : currentDate.getFullYear();
    const targetMonth = month ? parseInt(month) - 1 : currentDate.getMonth();

    const startDate = new Date(targetYear, targetMonth, 1);
    const endDate = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59);

    const stats = await GymSchedule.aggregate([
      {
        $match: {
          startTime: { $gte: startDate, $lte: endDate },
          status: { $ne: 'cancelled' }
        }
      },
      {
        $group: {
          _id: '$sessionType',
          count: { $sum: 1 },
          totalCapacity: { $sum: '$maxCapacity' },
          totalBookings: { $sum: '$currentBookings' },
          avgCapacity: { $avg: '$maxCapacity' }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    res.json({
      month: targetMonth + 1,
      year: targetYear,
      stats
    });
  } catch (err) {
    next(err);
  }
};

// Create a new gym session (Admin/Events Office only)
export const createGymSession = async (req, res, next) => {
  try {
    const { value, error } = gymScheduleSchema.validate(req.body);

    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    // Check for time conflicts
    const conflictingSession = await GymSchedule.findOne({
      location: value.location,
      startTime: { $lt: value.endTime },
      endTime: { $gt: value.startTime },
      status: { $ne: 'cancelled' }
    });

    if (conflictingSession) {
      return res.status(409).json({
        message: 'Time conflict detected. Another session is scheduled at the same location during this time.'
      });
    }

    const session = new GymSchedule({
      ...value,
      createdBy: req.user.id
    });

    console.log('Creating gym session with data:', {
      title: session.title,
      sessionType: session.sessionType,
      startTime: session.startTime,
      endTime: session.endTime,
      location: session.location,
      createdBy: session.createdBy
    });

    console.log('Saving to GymSchedule collection:', GymSchedule.collection.name);
    await session.save();
    console.log('Gym session saved with ID:', session._id);
    await session.populate('createdBy', 'firstName lastName email');

    res.status(201).json(session);
  } catch (err) {
    next(err);
  }
};

// Update a gym session (Admin/Events Office only)
export const updateGymSession = async (req, res, next) => {
  try {
    const sessionId = req.params.id;
    const { value, error } = gymScheduleSchema.validate(req.body);

    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const session = await GymSchedule.findById(sessionId);
    if (!session) {
      return res.status(404).json({ message: 'Gym session not found' });
    }

    // Check for time conflicts (excluding current session)
    const conflictingSession = await GymSchedule.findOne({
      _id: { $ne: sessionId },
      location: value.location,
      startTime: { $lt: value.endTime },
      endTime: { $gt: value.startTime },
      status: { $ne: 'cancelled' }
    });

    if (conflictingSession) {
      return res.status(409).json({
        message: 'Time conflict detected. Another session is scheduled at the same location during this time.'
      });
    }

    // Track if important fields changed
    const importantFieldsChanged =
      session.title !== value.title ||
      session.sessionType !== value.sessionType ||
      session.location !== value.location ||
      session.instructor?.name !== value.instructor?.name ||
      session.startTime?.getTime() !== new Date(value.startTime).getTime() ||
      session.endTime?.getTime() !== new Date(value.endTime).getTime() ||
      session.requirements !== value.requirements;

    Object.assign(session, value);
    session.lastModifiedBy = req.user.id;

    await session.save();
    await session.populate('createdBy', 'firstName lastName email');
    await session.populate('lastModifiedBy', 'firstName lastName email');

    // Send email notification if important fields changed
    if (importantFieldsChanged) {
      await notifySessionAttendees(
        session,
        () => `Gym session updated: ${session.title}`,
        (user) =>
          `<p>Hi ${user.firstName || 'there'},</p>
          <p>Your registered gym session "<strong>${session.title}</strong>" has been updated.</p>
          <p><strong>Session Details:</strong></p>
          <ul>
            <li><strong>Type:</strong> ${session.sessionType}</li>
            <li><strong>When:</strong> ${formatDateTime(session.startTime)} - ${formatDateTime(session.endTime)}</li>
            <li><strong>Location:</strong> ${session.location}</li>
            <li><strong>Instructor:</strong> ${session.instructor?.name || 'TBA'}</li>
          </ul>
          <p>If you can no longer attend, please unregister from the session.</p>`
      );
    }

    res.json(session);
  } catch (err) {
    next(err);
  }
};

// Register for a gym session
export const registerForSession = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    // Only students, staff, TA, and professors can register
    if (!['student', 'staff', 'ta', 'professor'].includes(userRole)) {
      return res.status(403).json({ message: 'Only students, staff, TA, and professors can register for gym sessions' });
    }

    // Get user information
    const user = await User.findById(userId).select('firstName lastName studentOrStaffId');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.studentOrStaffId) {
      return res.status(400).json({ message: 'GUC ID is required to register for a session' });
    }

    // Get session
    const session = await GymSchedule.findById(id);
    if (!session) {
      return res.status(404).json({ message: 'Gym session not found' });
    }

    // Check if session is available
    if (session.status !== 'scheduled') {
      return res.status(400).json({ message: 'Session is not available for registration' });
    }

    // Check if session is in the past
    if (new Date(session.startTime) < new Date()) {
      return res.status(400).json({ message: 'Cannot register for past sessions' });
    }

    // Check if session is full
    if (session.currentBookings >= session.maxCapacity) {
      return res.status(409).json({ message: 'Session is full' });
    }

    // Check if already registered
    const existingRegistration = await GymSessionRegistration.findOne({
      session: id,
      user: userId
    });

    if (existingRegistration) {
      return res.status(409).json({ message: 'You are already registered for this session' });
    }

    // Build attendee name
    const attendeeName = user.firstName && user.lastName
      ? `${user.firstName} ${user.lastName}`.trim()
      : user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Unknown';

    // Create registration
    const registration = await GymSessionRegistration.create({
      session: id,
      user: userId,
      attendeeName,
      attendeeGucId: user.studentOrStaffId
    });

    // Update session booking count
    session.currentBookings = (session.currentBookings || 0) + 1;
    await session.save();

    res.status(201).json({
      registration,
      message: 'Successfully registered for session'
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'You are already registered for this session' });
    }
    next(err);
  }
};

// Unregister from a gym session
export const unregisterFromSession = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Get registration
    const registration = await GymSessionRegistration.findOne({
      session: id,
      user: userId
    });

    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    // Get session
    const session = await GymSchedule.findById(id);
    if (!session) {
      return res.status(404).json({ message: 'Gym session not found' });
    }

    // Check if session has already started
    if (new Date(session.startTime) < new Date()) {
      return res.status(400).json({ message: 'Cannot unregister from a session that has already started' });
    }

    // Delete registration
    await GymSessionRegistration.findByIdAndDelete(registration._id);

    // Update session booking count
    session.currentBookings = Math.max(0, (session.currentBookings || 0) - 1);
    await session.save();

    res.json({ message: 'Successfully unregistered from session' });
  } catch (err) {
    next(err);
  }
};

// Get user's session registrations
export const getMySessionRegistrations = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const registrations = await GymSessionRegistration.find({ user: userId })
      .populate('session')
      .sort({ registeredAt: -1 });

    res.json({ registrations });
  } catch (err) {
    next(err);
  }
};
export const deleteGymSession = async (req, res, next) => {
  try {
    const sessionId = req.params.id;

    const session = await GymSchedule.findById(sessionId);
    if (!session) {
      return res.status(404).json({ message: 'Gym session not found' });
    }

    // Check if session has bookings
    if (session.currentBookings > 0) {
      return res.status(400).json({
        message: 'Cannot delete session with existing bookings. Consider cancelling instead.'
      });
    }

    await GymSchedule.findByIdAndDelete(sessionId);
    res.json({ message: 'Gym session deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// Reschedule a gym session (date/time/duration only)
export const rescheduleGymSession = async (req, res, next) => {
  try {
    const sessionId = req.params.id;
    const { value, error } = rescheduleSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const session = await GymSchedule.findById(sessionId);
    if (!session) {
      return res.status(404).json({ message: 'Gym session not found' });
    }
    if (session.status === 'cancelled') {
      return res.status(400).json({ message: 'Cannot reschedule a cancelled session' });
    }

    // Check for time conflicts (excluding current session)
    const conflictingSession = await GymSchedule.findOne({
      _id: { $ne: sessionId },
      location: session.location,
      startTime: { $lt: value.endTime },
      endTime: { $gt: value.startTime },
      status: { $ne: 'cancelled' }
    });

    if (conflictingSession) {
      return res.status(409).json({
        message: 'Time conflict detected. Another session is scheduled at the same location during this time.'
      });
    }

    session.startTime = value.startTime;
    session.endTime = value.endTime;
    session.lastModifiedBy = req.user.id;

    await session.save();
    await session.populate('createdBy', 'firstName lastName email');
    await session.populate('lastModifiedBy', 'firstName lastName email');

    await notifySessionAttendees(
      session,
      () => `Gym session rescheduled: ${session.title}`,
      (user) =>
        `<p>Hi ${user.firstName || 'there'},</p>
        <p>Your registered gym session "<strong>${session.title}</strong>" has been rescheduled.</p>
        <p><strong>New schedule:</strong> ${formatDateTime(session.startTime)} - ${formatDateTime(session.endTime)}</p>
        <p>If you can no longer attend, please unregister from the session.</p>`
    );

    res.json(session);
  } catch (err) {
    next(err);
  }
};

// Cancel a gym session (Admin/Events Office only)
export const cancelGymSession = async (req, res, next) => {
  try {
    const sessionId = req.params.id;
    const { reason } = req.body;

    const session = await GymSchedule.findById(sessionId);
    if (!session) {
      return res.status(404).json({ message: 'Gym session not found' });
    }
    if (session.status === 'cancelled') {
      return res.status(400).json({ message: 'Session is already cancelled' });
    }

    session.status = 'cancelled';
    session.lastModifiedBy = req.user.id;

    if (reason) {
      session.requirements = reason; // Store cancellation reason in requirements field
    }

    await session.save();
    await session.populate('createdBy', 'firstName lastName email');
    await session.populate('lastModifiedBy', 'firstName lastName email');

    await notifySessionAttendees(
      session,
      () => `Gym session cancelled: ${session.title}`,
      (user) =>
        `<p>Hi ${user.firstName || 'there'},</p>
        <p>Your gym session "<strong>${session.title}</strong>" scheduled for ${formatDateTime(session.startTime)} has been cancelled.</p>
        ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ''}
        <p>You do not need to take any action.</p>`
    );

    res.json(session);
  } catch (err) {
    next(err);
  }
};
