import mongoose from 'mongoose';
import Joi from 'joi';
import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import { User } from '../models/User.js';
import { EventFeedback } from '../models/EventFeedback.js';
import { sendMail } from '../config/mailer.js';
import { feedbackWarningTemplate } from '../emails/feedbackWarningTemplate.js';

const attendeeRoles = ['student', 'staff', 'ta', 'professor'];

const feedbackSchema = Joi.object({
  rating: Joi.number().integer().min(1).max(5).required(),
  comment: Joi.string().allow('').max(1000).optional()
});

const adminDeleteSchema = Joi.object({
  reason: Joi.string().allow('').max(500).optional()
});

const paginationDefaults = {
  page: 1,
  pageSize: 10
};

const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

const buildAuthorSnapshot = (user) => {
  const name =
    user?.name ||
    [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim() ||
    user?.email;

  return {
    name: name || '',
    email: user?.email || '',
    role: user?.role || ''
  };
};

async function ensureAttendedAndEvent(eventId, userId) {
  const now = new Date();

  const [event, user] = await Promise.all([
    Event.findById(eventId),
    User.findById(userId)
  ]);

  if (!event) {
    return { error: { status: 404, message: 'Event not found' } };
  }

  if (!user) {
    return { error: { status: 404, message: 'User not found' } };
  }

  if (event.endDate > now) {
    return { error: { status: 400, message: 'Feedback can only be submitted after the event ends' } };
  }

  const or = [];
  if (user.email) or.push({ email: user.email.toLowerCase() });
  if (user.studentOrStaffId) or.push({ universityId: user.studentOrStaffId });

  if (or.length === 0) {
    return { error: { status: 403, message: 'Unable to verify attendance for this user' } };
  }

  const registration = await Registration.findOne({ event: eventId, $or: or });
  if (!registration) {
    return { error: { status: 403, message: 'Feedback is limited to attendees who registered for this event' } };
  }

  return { event, user };
}

export async function recalculateEventRatings(eventId) {
  const normalizedId =
    eventId instanceof mongoose.Types.ObjectId ? eventId.toHexString() : String(eventId);
  const eventObjectId = new mongoose.Types.ObjectId(normalizedId);

  const matchStage = { event: eventObjectId, status: 'active' };
  const [stats] = await EventFeedback.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$event',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 }
      }
    }
  ]);

  const averageRating = stats ? Number(stats.avgRating.toFixed(2)) : 0;
  const ratingCount = stats ? stats.count : 0;

  await Event.findByIdAndUpdate(
    eventObjectId,
    { averageRating, ratingCount },
    { new: true }
  );

  return { averageRating, ratingCount };
}

export async function getEventFeedback(req, res, next) {
  try {
    const { eventId } = req.params;
    if (!isValidObjectId(eventId)) {
      return res.status(400).json({ message: 'Invalid event id' });
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || paginationDefaults.page);
    const pageSize = Math.min(50, Math.max(1, parseInt(req.query.pageSize, 10) || paginationDefaults.pageSize));
    const skip = (page - 1) * pageSize;

    const event = await Event.findById(eventId).select('averageRating ratingCount');
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const filter = { event: eventId, status: 'active' };
    const [items, total] = await Promise.all([
      EventFeedback.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize)
        .select('author rating comment authorSnapshot createdAt updatedAt'),
      EventFeedback.countDocuments(filter)
    ]);

    return res.json({
      items,
      total,
      page,
      pageSize,
      averageRating: event.averageRating || 0,
      ratingCount: event.ratingCount || 0
    });
  } catch (err) {
    next(err);
  }
}

export async function createOrUpdateFeedback(req, res, next) {
  try {
    const { value, error } = feedbackSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.message });
    }

    const { eventId } = req.params;
    if (!isValidObjectId(eventId)) {
      return res.status(400).json({ message: 'Invalid event id' });
    }

    if (!attendeeRoles.includes(req.user?.role)) {
      return res.status(403).json({ message: 'Only attendees can submit feedback' });
    }

    const { event, user, error: ensureError } = await ensureAttendedAndEvent(eventId, req.user.id);
    if (ensureError) {
      return res.status(ensureError.status).json({ message: ensureError.message });
    }

    const update = {
      $set: {
        rating: value.rating,
        authorSnapshot: buildAuthorSnapshot(user),
        status: 'active',
        warningEmailSent: false
      },
      $unset: { deletedBy: '', deletedAt: '' }
    };

    if (value.comment !== undefined) {
      update.$set.comment = value.comment.trim();
    }

    const feedback = await EventFeedback.findOneAndUpdate(
      { event: eventId, author: user._id },
      update,
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );

    const stats = await recalculateEventRatings(event._id);

    return res.status(201).json({ feedback, ...stats });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Feedback already exists for this event' });
    }
    next(err);
  }
}

export async function deleteOwnFeedback(req, res, next) {
  try {
    const { feedbackId } = req.params;
    if (!isValidObjectId(feedbackId)) {
      return res.status(400).json({ message: 'Invalid feedback id' });
    }

    const feedback = await EventFeedback.findOne({ _id: feedbackId, author: req.user.id });
    if (!feedback) {
      return res.status(404).json({ message: 'Feedback not found' });
    }

    feedback.status = 'deletedByAuthor';
    feedback.deletedBy = req.user.id;
    feedback.deletedAt = new Date();
    await feedback.save();

    await recalculateEventRatings(feedback.event);

    return res.json({ message: 'Feedback removed' });
  } catch (err) {
    next(err);
  }
}

export async function adminListAllFeedback(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || paginationDefaults.page);
    const pageSize = Math.min(100, Math.max(1, parseInt(req.query.pageSize, 10) || paginationDefaults.pageSize));
    const skip = (page - 1) * pageSize;

    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status;
    }
    if (req.query.eventId) {
      if (!isValidObjectId(req.query.eventId)) {
        return res.status(400).json({ message: 'Invalid event id' });
      }
      filter.event = req.query.eventId;
    }
    if (req.query.authorRole) {
      filter['authorSnapshot.role'] = req.query.authorRole;
    }
    const hasMin = req.query.minRating !== undefined && req.query.minRating !== '';
    const hasMax = req.query.maxRating !== undefined && req.query.maxRating !== '';
    const minRating = hasMin ? Number(req.query.minRating) : undefined;
    const maxRating = hasMax ? Number(req.query.maxRating) : undefined;
    const includeMin = minRating !== undefined && !Number.isNaN(minRating);
    const includeMax = maxRating !== undefined && !Number.isNaN(maxRating);
    if (includeMin || includeMax) {
      filter.rating = {};
      if (includeMin) filter.rating.$gte = minRating;
      if (includeMax) filter.rating.$lte = maxRating;
    }

    const [items, total] = await Promise.all([
      EventFeedback.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize)
        .populate('event', 'title startDate endDate averageRating ratingCount')
        .populate('author', 'firstName lastName email role')
        .lean(),
      EventFeedback.countDocuments(filter)
    ]);

    return res.json({ items, total, page, pageSize });
  } catch (err) {
    next(err);
  }
}

async function resolveAuthorEmail(feedback) {
  if (feedback.authorSnapshot?.email) {
    return { email: feedback.authorSnapshot.email, name: feedback.authorSnapshot.name };
  }
  const user = await User.findById(feedback.author).select('email firstName lastName name');
  if (!user) return { email: null, name: '' };
  return {
    email: user.email,
    name: user.name || [user.firstName, user.lastName].filter(Boolean).join(' ').trim()
  };
}

export async function adminDeleteFeedback(req, res, next) {
  try {
    const { feedbackId } = req.params;
    if (!isValidObjectId(feedbackId)) {
      return res.status(400).json({ message: 'Invalid feedback id' });
    }

    const { value, error } = adminDeleteSchema.validate(req.body || {});
    if (error) {
      return res.status(400).json({ message: error.message });
    }

    const feedback = await EventFeedback.findById(feedbackId).populate('event', 'title');
    if (!feedback) {
      return res.status(404).json({ message: 'Feedback not found' });
    }

    if (feedback.status === 'deletedByAdmin') {
      return res.status(400).json({ message: 'Feedback already removed by an admin' });
    }

    feedback.status = 'deletedByAdmin';
    feedback.deletedBy = req.user.id;
    feedback.deletedAt = new Date();
    await feedback.save();

    const { email, name } = await resolveAuthorEmail(feedback);
    if (email && !feedback.warningEmailSent) {
      try {
        await sendMail({
          to: email,
          subject: 'Your event feedback was removed',
          html: feedbackWarningTemplate({
            authorName: name || 'Attendee',
            eventTitle: feedback.event?.title || 'the event',
            rating: feedback.rating,
            comment: feedback.comment,
            reason: value.reason || ''
          })
        });
        feedback.warningEmailSent = true;
        await feedback.save();
      } catch (mailErr) {
        console.error('Failed to send feedback warning email:', mailErr);
      }
    }

    const eventIdForStats = feedback.event?._id || feedback.event;
    await recalculateEventRatings(eventIdForStats);

    return res.json({ feedback });
  } catch (err) {
    next(err);
  }
}
