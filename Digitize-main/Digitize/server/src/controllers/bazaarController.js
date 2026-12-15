import { Event } from '../models/Event.js';
import { createNotificationForRoles } from './notificationController.js';

// ... createBazaar function is the same ...
export const createBazaar = async (req, res, next) => {
  try {
    const { name, startDate, endDate, location, description, registrationDeadline, allowedRoles, vendorFee } = req.body;
    if (!name || !startDate || !endDate || !location || !registrationDeadline) {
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
    const bazaarEvent = await Event.create({
      title: name,
      type: 'bazaar',
      startDate: start,
      endDate: end,
      location,
      description,
      registrationDeadline: deadline,
      allowedRoles: allowedRoles || [],
      vendorFee: Number(vendorFee || 0),
      createdBy: req.user._id,
    });

    // Notify all users (Student/Staff/Events Office/TA/Professor) about new event
    const creatorName = `${req.user.firstName || ''} ${req.user.lastName || ''}`.trim() || req.user.name || 'Someone';
    await createNotificationForRoles(['student', 'staff', 'eventOffice', 'ta', 'professor'], {
      type: 'event_created',
      title: 'New Bazaar Added',
      message: `${creatorName} added a new bazaar: "${name}"`,
      link: `/events/${bazaarEvent._id}`,
      metadata: {
        eventId: bazaarEvent._id,
        eventType: 'bazaar'
      }
    });

    res.status(201).json(bazaarEvent);
  } catch (err) {
    next(err);
  }
};


// --- THIS FUNCTION HAS BEEN MODIFIED ---
export const editBazaar = async (req, res, next) => {
  try {
    const bazaarEvent = await Event.findById(req.params.id);

    if (!bazaarEvent || bazaarEvent.type !== 'bazaar') {
      return res.status(404).json({ message: "Bazaar not found" });
    }

    // This check prevents editing an event that has already started
    if (new Date() >= new Date(bazaarEvent.startDate)) {
      return res.status(400).json({ message: "Cannot edit a bazaar that has already started." });
    }

    // --- ADDED VALIDATION FOR INCOMING DATES ---
    const { name, startDate, endDate, location, description, registrationDeadline, allowedRoles, vendorFee } = req.body;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const deadline = new Date(registrationDeadline);

    if (end <= start) {
      return res.status(400).json({ message: "End date must be after the start date." });
    }
    if (deadline >= start) {
      return res.status(400).json({ message: "Registration deadline must be before the start date." });
    }
    // --- END OF VALIDATION ---

    // Update fields
    bazaarEvent.title = name ?? bazaarEvent.title;
    bazaarEvent.startDate = start ?? bazaarEvent.startDate;
    bazaarEvent.endDate = end ?? bazaarEvent.endDate;
    bazaarEvent.location = location ?? bazaarEvent.location;
    bazaarEvent.description = description ?? bazaarEvent.description;
    bazaarEvent.registrationDeadline = deadline ?? bazaarEvent.registrationDeadline;
    bazaarEvent.allowedRoles = allowedRoles ?? bazaarEvent.allowedRoles;
    if (vendorFee !== undefined) bazaarEvent.vendorFee = Number(vendorFee || 0);

    await bazaarEvent.save();
    res.json(bazaarEvent);
  } catch (err) {
    next(err);
  }
};


// ... getBazaar and getAllBazaars functions are the same ...
export const getBazaar = async (req, res, next) => {
  try {
    const bazaarEvent = await Event.findById(req.params.id);
    if (!bazaarEvent || bazaarEvent.type !== 'bazaar') {
      return res.status(404).json({ message: "Bazaar not found" });
    }
    res.json(bazaarEvent);
  } catch (err) {
    next(err);
  }
};
export const getAllBazaars = async (req, res, next) => {
  try {
    const bazaars = await Event.find({ type: 'bazaar' }).sort({ startDate: 1 });
    res.json(bazaars);
  } catch (err) {
    next(err);
  }
};