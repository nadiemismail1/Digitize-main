import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';

// Universal delete function for all event types
export const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Check permissions: Professors can only delete their own events, Events Office and Admin can delete any
    if (req.user.role === 'professor' && event.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this event" });
    }

    // Only allow deletion if event hasn't started (for professors)
    // Events Office and Admin can delete events even after they start
    if (req.user.role === 'professor' && new Date() >= new Date(event.startDate)) {
      return res.status(400).json({ message: "Cannot delete an event that has already started" });
    }

    // Check if there are any registrations for this event
    const registrationCount = await Registration.countDocuments({ event: req.params.id });
    
    if (registrationCount > 0) {
      return res.status(400).json({ 
        message: `Cannot delete ${event.type}. ${registrationCount} people are already registered for this event.` 
      });
    }

    await Event.findByIdAndDelete(req.params.id);

    res.json({ message: `${event.type.charAt(0).toUpperCase() + event.type.slice(1)} deleted successfully` });
  } catch (err) {
    next(err);
  }
};

export const archiveEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (event.archived) {
      return res.status(400).json({ message: 'Event is already archived' });
    }

    if (new Date(event.endDate) > new Date()) {
      return res.status(400).json({ message: 'Only past events can be archived' });
    }

    event.archived = true;
    event.archivedAt = new Date();
    event.archivedBy = req.user._id;
    await event.save();

    res.json({ message: 'Event archived successfully', event });
  } catch (err) {
    next(err);
  }
};

// Get registration count for an event
export const getEventRegistrationCount = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    const registrationCount = await Registration.countDocuments({ event: req.params.id });
    
    res.json({ 
      eventId: req.params.id,
      eventTitle: event.title,
      eventType: event.type,
      registrationCount,
      canDelete: registrationCount === 0
    });
  } catch (err) {
    next(err);
  }
};

// Get all events with registration counts (for Events Office and Admin)
export const getAllEventsWithRegistrationCounts = async (req, res, next) => {
  try {
    const includeArchived = req.query.includeArchived === 'true';
    const filter = includeArchived ? {} : { archived: { $ne: true } };

    const events = await Event.find(filter)
      .populate('createdBy', 'firstName lastName email')
      .sort({ createdAt: -1 });

    // Get registration counts for all events
    const eventsWithCounts = await Promise.all(
      events.map(async (event) => {
        const registrationCount = await Registration.countDocuments({ event: event._id });
        return {
          ...event.toObject(),
          registrationCount,
          canDelete: registrationCount === 0
        };
      })
    );

    res.json(eventsWithCounts);
  } catch (err) {
    next(err);
  }
};

//export const getEventLocations = async (req, res, next) => {
  //try {
 //   const locations = await Event.distinct('location');
  //  res.json(locations);
 // } catch (err) {
  //  next(err);
 // }
//};


