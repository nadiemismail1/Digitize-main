import { Event } from '../models/Event.js';
import { createNotificationForRoles } from './notificationController.js';

// ✅ Create Trip (as an Event)
export const createTrip = async (req, res, next) => {
  try {
    const { name, startDate, endDate, location, description, registrationDeadline, price, capacity, allowedRoles } = req.body;
    console.log('🔍 tripController - received allowedRoles:', allowedRoles);

    if (!name || !startDate || !endDate || !location || !registrationDeadline || !price || !capacity) {
      return res.status(400).json({ message: "Missing required fields" });
    }
    const start = new Date(startDate);
    const end = new Date(endDate);
    const deadline = new Date(registrationDeadline);
    if (end <= start) {
      return res.status(400).json({ message: "End date must be after the start date." });
    }
    if (deadline >= start) {
      return res.status(400).json({ message: "Registration deadline must be before the start date." });
    }
    if (start < new Date()) {
      return res.status(400).json({ message: "Start date cannot be in the past." });
    }
    // --- THIS LINE WAS MISSING ---
    if (deadline < new Date()) {
      return res.status(400).json({ message: "Registration deadline cannot be in the past." });
    }

    const tripEvent = await Event.create({
      title: name,
      type: 'trip',
      startDate: start,
      endDate: end,
      location,
      description,
      registrationDeadline: deadline,
      price,
      capacity,
      allowedRoles: allowedRoles || [],
      createdBy: req.user._id,
    });
    console.log('✅ Trip created - saved allowedRoles:', tripEvent.allowedRoles);

    // Notify all users (Student/Staff/Events Office/TA/Professor) about new event
    const creatorName = `${req.user.firstName || ''} ${req.user.lastName || ''}`.trim() || req.user.name || 'Someone';
    await createNotificationForRoles(['student', 'staff', 'eventOffice', 'ta', 'professor'], {
      type: 'event_created',
      title: 'New Trip Added',
      message: `${creatorName} added a new trip: "${name}"`,
      link: `/events/${tripEvent._id}`,
      metadata: {
        eventId: tripEvent._id,
        eventType: 'trip'
      }
    });

    res.status(201).json(tripEvent);
  } catch (err) {
    next(err);
  }
};

// ✅ Edit Trip (only before it starts)
export const editTrip = async (req, res, next) => {
  try {
    const tripEvent = await Event.findById(req.params.id);
    if (!tripEvent || tripEvent.type !== 'trip') {
      return res.status(404).json({ message: "Trip not found" });
    }
    if (new Date() >= new Date(tripEvent.startDate)) {
      return res.status(400).json({ message: "Cannot edit a trip that has already started." });
    }

    const { name, startDate, endDate, location, description, registrationDeadline, price, capacity, allowedRoles, acceptsVolunteers } = req.body;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const deadline = new Date(registrationDeadline);

    if (end <= start) {
      return res.status(400).json({ message: "End date must be after the start date." });
    }
    if (deadline >= start) {
      return res.status(400).json({ message: "Registration deadline must be before the start date." });
    }
    if (deadline < new Date()) {
      return res.status(400).json({ message: "Registration deadline cannot be in the past." });
    }

    tripEvent.title = name ?? tripEvent.title;
    tripEvent.startDate = start ?? tripEvent.startDate;
    tripEvent.endDate = end ?? tripEvent.endDate;
    tripEvent.location = location ?? tripEvent.location;
    tripEvent.description = description ?? tripEvent.description;
    tripEvent.registrationDeadline = deadline ?? tripEvent.registrationDeadline;
    tripEvent.price = price ?? tripEvent.price;
    tripEvent.capacity = capacity ?? tripEvent.capacity;
    tripEvent.allowedRoles = allowedRoles ?? tripEvent.allowedRoles;
    if (acceptsVolunteers !== undefined) tripEvent.acceptsVolunteers = acceptsVolunteers;

    await tripEvent.save();
    res.json(tripEvent);
  } catch (err) {
    next(err);
  }
};

// ✅ Get single trip (for edit page)
export const getTrip = async (req, res, next) => {
  try {
    const tripEvent = await Event.findById(req.params.id);
    if (!tripEvent || tripEvent.type !== 'trip') {
      return res.status(404).json({ message: "Trip not found" });
    }
    res.json(tripEvent);
  } catch (err) {
    next(err);
  }
};

// ✅ Get all trips (public)
export const getAllTrips = async (req, res, next) => {
  try {
    const trips = await Event.find({ type: 'trip', archived: { $ne: true } }).sort({ startDate: 1 });
    res.json(trips);
  } catch (err) {
    next(err);
  }
};