import mongoose from 'mongoose';
import { Event } from '../models/Event.js';
import Joi from 'joi';
import { Registration } from '../models/Registration.js';
import { EditRequest } from '../models/EditRequest.js';

export async function searchEvents(req, res, next) {
  try {
    const { q, type, location, professorName, date, dateFrom, dateTo } = req.query;
    const filter = { archived: { $ne: true } };
    const orFilters = [];

    if (type) {
      filter.type = type;
    }

    if (location && typeof location === 'string' && location.trim()) {
      filter.location = { $regex: location.trim(), $options: 'i' };
    }

    if (q && typeof q === 'string' && q.trim()) {
      const searchTerm = q.trim();
      orFilters.push(
        { title: { $regex: searchTerm, $options: 'i' } },
        { professorName: { $regex: searchTerm, $options: 'i' } },
        { participatingProfessors: { $regex: searchTerm, $options: 'i' } }
      );
    }

    if (professorName && typeof professorName === 'string' && professorName.trim()) {
      const profTerm = professorName.trim();
      // Explicit professor filter (useful for workshops/conferences)
      orFilters.push(
        { professorName: { $regex: profTerm, $options: 'i' } },
        { participatingProfessors: { $regex: profTerm, $options: 'i' } }
      );
    }

    if (orFilters.length > 0) {
      filter.$or = orFilters;
    }

    // Date filtering: supports a single day (`date`) or a range (`dateFrom`/`dateTo`)
    if (date) {
      const d = new Date(date);
      if (!isNaN(d.getTime())) {
        const dayStart = new Date(d);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(d);
        dayEnd.setHours(23, 59, 59, 999);
        filter.startDate = { ...(filter.startDate || {}), $lte: dayEnd };
        filter.endDate = { ...(filter.endDate || {}), $gte: dayStart };
      }
    } else {
      const rangeStart = dateFrom ? new Date(dateFrom) : null;
      const rangeEnd = dateTo ? new Date(dateTo) : null;
      if (rangeStart && !isNaN(rangeStart.getTime())) {
        filter.startDate = { ...(filter.startDate || {}), $gte: rangeStart };
      }
      if (rangeEnd && !isNaN(rangeEnd.getTime())) {
        filter.startDate = { ...(filter.startDate || {}), $lte: rangeEnd };
      }
    }

    const results = await Event.find(filter)
      .select('title type startDate endDate location professorName participatingProfessors description registrationDeadline averageRating ratingCount')
      .sort({ startDate: 1 })
      .lean();

    return res.json({ results });
  } catch (err) {
    next(err);
  }
}

export async function getEventSummary(req, res, next) {
  try {
    const { eventId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ message: 'Invalid event id' });
    }

    const event = await Event.findById(eventId)
      .select(
        'title type description location startDate endDate registrationDeadline professorName participatingProfessors shortDescription fullAgenda capacity price averageRating ratingCount status bookedSeats seatReservations'
      )
      .lean();

    if (!event || event.archived) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Clean up expired reservations in memory for the response (and async update DB)
    const now = new Date();
    if (event.seatReservations && event.seatReservations.length > 0) {
      const activeReservations = event.seatReservations.filter(r => new Date(r.expiresAt) > now);

      // If we found expired ones, trigger a cleanup in background
      if (activeReservations.length < event.seatReservations.length) {
        Event.findByIdAndUpdate(eventId, {
          $pull: { seatReservations: { expiresAt: { $lte: now } } }
        }).exec().catch(console.error);
      }

      event.seatReservations = activeReservations;
    }

    const registrationCount = await Registration.countDocuments({ event: eventId });
    return res.json({ event, registrationCount });
  } catch (err) {
    next(err);
  }
}

const registrationSchema = Joi.object({
  eventId: Joi.string().required(),
  role: Joi.string().valid('student', 'staff', 'ta', 'professor').required(),
  name: Joi.string().min(2).max(120).required(),
  email: Joi.string().email().required(),
  universityId: Joi.string().min(3).max(64).required()
});

export async function registerForEvent(req, res, next) {
  try {
    const { value, error } = registrationSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    const event = await Event.findById(value.eventId).lean();
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.archived) {
      return res.status(400).json({ message: 'Registrations are closed for this event' });
    }
    if (!['workshop', 'trip', 'bazaar'].includes(event.type)) {
      return res.status(400).json({ message: 'Registration is only allowed for workshops, trips, and bazaars' });
    }

    // DEBUG: Log event details and allowedRoles
    console.log(`🔍 Event Type: ${event.type}, AllowedRoles: ${JSON.stringify(event.allowedRoles)}, User Role: ${value.role}`);

    // If the event restricts allowedRoles, enforce it
    if (event.allowedRoles && Array.isArray(event.allowedRoles) && event.allowedRoles.length > 0) {
      console.log(`✅ AllowedRoles is enforced for this event`);
      if (!event.allowedRoles.includes(value.role)) {
        console.log(`❌ User role ${value.role} not in allowed roles. Rejecting registration.`);
        return res.status(403).json({ message: 'You are not allowed to register for this event' });
      }
    } else {
      console.log(`⚠️ AllowedRoles not enforced (empty or undefined)`);
    }

    try {
      const registration = await Registration.create({
        event: value.eventId,
        role: value.role,
        name: value.name,
        email: value.email,
        universityId: value.universityId
      });
      return res.status(201).json({ registrationId: registration._id });
    } catch (e) {
      if (e && e.code === 11000) {
        return res.status(409).json({ message: 'You are already registered for this event' });
      }
      throw e;
    }
  } catch (err) {
    next(err);
  }
}

export async function listMyRegistrations(req, res, next) {
  try {
    const email = req.query.email || req.user?.email;
    const universityId = req.query.universityId;
    const or = [];
    if (email) or.push({ email });
    if (universityId) or.push({ universityId });
    if (or.length === 0) return res.status(400).json({ message: 'email or universityId required' });

    const regs = await Registration.find({ $or: or })
      .populate({ path: 'event', select: 'title type startDate endDate location professorName' })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ registrations: regs });
  } catch (err) { next(err); }
}

// Event Office requests edit
export async function requestEventEdit(req, res, next) {
  try {
    const schema = Joi.object({
      eventId: Joi.string().required(),
      proposedChanges: Joi.object().min(1).required(),
      reason: Joi.string().allow('').optional()
    });
    const { value, error } = schema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    const event = await Event.findById(value.eventId).lean();
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.type !== 'workshop') {
      return res.status(400).json({ message: 'Edit requests are currently supported for workshops only' });
    }

    const reqDoc = await EditRequest.create({
      event: value.eventId,
      requestedBy: req.user?.id,
      proposedChanges: value.proposedChanges,
      reason: value.reason || ''
    });
    res.status(201).json({ requestId: reqDoc._id });
  } catch (err) { next(err); }
}

export async function listWorkshopEditRequestsForProfessor(req, res, next) {
  try {
    const requests = await EditRequest.find({ status: { $in: ['pending', 'approved', 'rejected', 'applied'] } })
      .populate({
        path: 'event',
        match: { type: 'workshop', createdBy: req.user?._id },
        select: 'title startDate endDate location shortDescription fullAgenda facultyResponsible participatingProfessors requiredBudget fundingSource extraResources capacity registrationDeadline description workshopStatus approvalNotes createdBy createdAt'
      })
      .populate('requestedBy', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .lean();

    const filtered = requests.filter((reqDoc) => reqDoc.event);
    res.json({ requests: filtered });
  } catch (err) {
    next(err);
  }
}

// Admin lists pending edit requests
export async function listPendingEditRequests(req, res, next) {
  try {
    const reqs = await EditRequest.find({ status: 'pending' })
      .populate('event', 'title type startDate endDate')
      .populate('requestedBy', 'email firstName lastName')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ requests: reqs });
  } catch (err) { next(err); }
}

// Admin approve/reject
export async function decideEditRequest(req, res, next) {
  try {
    const schema = Joi.object({ status: Joi.string().valid('approved', 'rejected').required() });
    const { value, error } = schema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    const { requestId } = req.params;
    const editReq = await EditRequest.findById(requestId);
    if (!editReq) return res.status(404).json({ message: 'Request not found' });
    if (editReq.status !== 'pending') return res.status(400).json({ message: 'Already processed' });

    editReq.status = value.status;
    editReq.decidedBy = req.user?.id;
    editReq.decidedAt = new Date();
    await editReq.save();
    res.json({ request: editReq });
  } catch (err) { next(err); }
}

// Event Office applies approved changes
export async function applyApprovedEdit(req, res, next) {
  try {
    const schema = Joi.object({ requestId: Joi.string().required() });
    const { value, error } = schema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    const editReq = await EditRequest.findById(value.requestId);
    if (!editReq) return res.status(404).json({ message: 'Request not found' });
    if (editReq.status !== 'approved') return res.status(400).json({ message: 'Request not approved' });

    const event = await Event.findById(editReq.event);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    Object.assign(event, editReq.proposedChanges);
    await event.save();

    editReq.status = 'applied';
    await editReq.save();

    res.json({ event });
  } catch (err) { next(err); }
}

export async function reserveSeat(req, res, next) {
  try {
    const schema = Joi.object({
      eventId: Joi.string().required(),
      seatNumber: Joi.string().required()
    });
    const { value, error } = schema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    const userId = req.user.id;
    const now = new Date();

    // Atomic check and update to prevent race conditions
    // We want to find the event where:
    // 1. ID matches
    // 2. Seat is NOT in bookedSeats
    // 3. Seat is NOT in seatReservations OR it is in seatReservations but expired

    // First, clean up expired reservations for this event to make space
    await Event.updateOne(
      { _id: value.eventId },
      { $pull: { seatReservations: { expiresAt: { $lte: now } } } }
    );

    const event = await Event.findById(value.eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.type !== 'trip') return res.status(400).json({ message: 'Not a trip' });

    if (event.bookedSeats.includes(value.seatNumber)) {
      return res.status(409).json({ message: 'Seat already booked' });
    }

    // Check active reservations
    const isReserved = event.seatReservations.some(r => r.seatNumber === value.seatNumber && new Date(r.expiresAt) > now);
    if (isReserved) {
      // If reserved by SAME user, just extend/return success? 
      // Requirement says "releases... if I don't pay". 
      // Let's say if reserved by same user, we refresh it. If another user, block.
      const myRes = event.seatReservations.find(r => r.seatNumber === value.seatNumber && r.userId.toString() === userId);
      if (myRes) {
        // Extend reservation
        myRes.expiresAt = new Date(now.getTime() + 5 * 60000);
        await event.save();
        return res.json({ success: true, expiresAt: myRes.expiresAt });
      }
      return res.status(409).json({ message: 'Seat is currently reserved by someone else' });
    }

    // Reserve it
    const expiresAt = new Date(now.getTime() + 5 * 60000); // 5 minutes
    event.seatReservations.push({
      seatNumber: value.seatNumber,
      userId,
      expiresAt
    });
    await event.save();

    res.json({ success: true, expiresAt });
  } catch (err) { next(err); }
}

export async function releaseSeat(req, res, next) {
  try {
    const schema = Joi.object({
      eventId: Joi.string().required(),
      seatNumber: Joi.string().required()
    });
    const { value, error } = schema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    const userId = req.user.id;

    await Event.updateOne(
      { _id: value.eventId },
      { $pull: { seatReservations: { seatNumber: value.seatNumber, userId } } }
    );

    res.json({ success: true });
  } catch (err) { next(err); }
}
