import { Event } from '../models/Event.js';
import { User } from '../models/User.js';
import Joi from 'joi';
import { createNotificationForRoles } from './notificationController.js';

// Validation schemas
const createConferenceSchema = Joi.object({
  name: Joi.string().required().max(200).trim(),
  location: Joi.string().valid('GUC Cairo', 'GUC Berlin').required(),
  startDate: Joi.string().required(),
  endDate: Joi.string().required(),
  startTime: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
  endTime: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
  shortDescription: Joi.string().required().max(500).trim(),
  fullAgenda: Joi.string().required().max(2000).trim(),
  conferenceWebsite: Joi.string().uri().required().trim(),
  requiredBudget: Joi.number().min(0).required(),
  fundingSource: Joi.string().valid('GUC', 'External').required(),
  extraResources: Joi.string().max(1000).trim().allow(''),
  capacity: Joi.number().min(1).required(),
  registrationDeadline: Joi.date().required()
});

const updateConferenceSchema = createConferenceSchema;

// Create Conference (as an Event)
export const createConference = async (req, res, next) => {
  try {
    // Validate input
    const { value, error } = createConferenceSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    // Combine date and time
    const startDateTime = new Date(`${value.startDate}T${value.startTime}`);
    const endDateTime = new Date(`${value.endDate}T${value.endTime}`);

    // Validate that dates are valid
    if (isNaN(startDateTime.getTime())) {
      return res.status(400).json({ message: 'Invalid start date or time format' });
    }
    if (isNaN(endDateTime.getTime())) {
      return res.status(400).json({ message: 'Invalid end date or time format' });
    }

    // Additional validation
    if (endDateTime <= startDateTime) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }
    
    if (value.registrationDeadline >= startDateTime) {
      return res.status(400).json({ message: 'Registration deadline must be before start date' });
    }

    if (startDateTime < new Date()) {
      return res.status(400).json({ message: 'Start date cannot be in the past' });
    }

    if (value.registrationDeadline < new Date()) {
      return res.status(400).json({ message: 'Registration deadline cannot be in the past' });
    }

    // Create conference as an Event
    const conferenceEvent = await Event.create({
      title: value.name,
      type: 'conference',
      startDate: startDateTime,
      endDate: endDateTime,
      location: value.location,
      description: value.shortDescription,
      registrationDeadline: value.registrationDeadline,
      capacity: value.capacity,
      professorName: req.user.firstName + ' ' + req.user.lastName,
      
      // Conference-specific fields
      shortDescription: value.shortDescription,
      fullAgenda: value.fullAgenda,
      conferenceWebsite: value.conferenceWebsite,
      requiredBudget: value.requiredBudget,
      fundingSource: value.fundingSource,
      extraResources: value.extraResources,
      
      createdBy: req.user._id,
    });

    // Notify all users (Student/Staff/Events Office/TA/Professor) about new event
    const creatorName = `${req.user.firstName || ''} ${req.user.lastName || ''}`.trim() || req.user.name || 'Someone';
    await createNotificationForRoles(['student', 'staff', 'eventOffice', 'ta', 'professor'], {
      type: 'event_created',
      title: 'New Conference Added',
      message: `${creatorName} added a new conference: "${value.name}"`,
      link: `/events/${conferenceEvent._id}`,
      metadata: {
        eventId: conferenceEvent._id,
        eventType: 'conference'
      }
    });

    res.status(201).json(conferenceEvent);
  } catch (err) {
    next(err);
  }
};

// Edit Conference (only before it starts)
export const editConference = async (req, res, next) => {
  try {
    const conferenceEvent = await Event.findById(req.params.id);
    
    if (!conferenceEvent || conferenceEvent.type !== 'conference') {
      return res.status(404).json({ message: "Conference not found" });
    }

    // Check permissions: Professors can only edit their own conferences, Events Office can edit any
    if (req.user.role === 'professor' && conferenceEvent.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to edit this conference" });
    }

    // Only allow editing if conference hasn't started (for professors)
    // Events Office can edit conferences even after they start
    if (req.user.role === 'professor' && new Date() >= new Date(conferenceEvent.startDate)) {
      return res.status(400).json({ message: "Cannot edit a conference that has already started" });
    }

    // Validate input
    const { value, error } = updateConferenceSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    // Combine date and time
    const startDateTime = new Date(`${value.startDate}T${value.startTime}`);
    const endDateTime = new Date(`${value.endDate}T${value.endTime}`);

    // Validate that dates are valid
    if (isNaN(startDateTime.getTime())) {
      return res.status(400).json({ message: 'Invalid start date or time format' });
    }
    if (isNaN(endDateTime.getTime())) {
      return res.status(400).json({ message: 'Invalid end date or time format' });
    }

    // Additional validation
    if (endDateTime <= startDateTime) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }
    
    if (value.registrationDeadline >= startDateTime) {
      return res.status(400).json({ message: 'Registration deadline must be before start date' });
    }

    // Only check past dates for professors (Events Office can edit past conferences)
    if (req.user.role === 'professor' && startDateTime < new Date()) {
      return res.status(400).json({ message: 'Start date cannot be in the past' });
    }

    if (req.user.role === 'professor' && value.registrationDeadline < new Date()) {
      return res.status(400).json({ message: 'Registration deadline cannot be in the past' });
    }

    // Update fields
    conferenceEvent.title = value.name;
    conferenceEvent.startDate = startDateTime;
    conferenceEvent.endDate = endDateTime;
    conferenceEvent.location = value.location;
    conferenceEvent.description = value.shortDescription;
    conferenceEvent.registrationDeadline = value.registrationDeadline;
    conferenceEvent.capacity = value.capacity;
    
    // Conference-specific fields
    conferenceEvent.shortDescription = value.shortDescription;
    conferenceEvent.fullAgenda = value.fullAgenda;
    conferenceEvent.conferenceWebsite = value.conferenceWebsite;
    conferenceEvent.requiredBudget = value.requiredBudget;
    conferenceEvent.fundingSource = value.fundingSource;
    conferenceEvent.extraResources = value.extraResources;

    await conferenceEvent.save();

    res.json(conferenceEvent);
  } catch (err) {
    next(err);
  }
};

// Get single conference
export const getConference = async (req, res, next) => {
  try {
    const conference = await Event.findById(req.params.id).populate('createdBy', 'firstName lastName email');
    
    if (!conference || conference.type !== 'conference') {
      return res.status(404).json({ message: "Conference not found" });
    }

    res.json(conference);
  } catch (err) {
    next(err);
  }
};

// Get my conferences (for professors)
export const getMyConferences = async (req, res, next) => {
  try {
    const conferences = await Event.find({
      type: 'conference',
      createdBy: req.user._id
    }).sort({ createdAt: -1 });

    res.json(conferences);
  } catch (err) {
    next(err);
  }
};

// Get all conferences (for events office)
export const getAllConferences = async (req, res, next) => {
  try {
    const conferences = await Event.find({ type: 'conference' })
      .populate('createdBy', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.json(conferences);
  } catch (err) {
    next(err);
  }
};

// Delete conference (only if not started and no registrations)
export const deleteConference = async (req, res, next) => {
  try {
    const conference = await Event.findById(req.params.id);
    
    if (!conference || conference.type !== 'conference') {
      return res.status(404).json({ message: "Conference not found" });
    }

    // Only allow deletion if conference hasn't started (for professors)
    // Events Office and Admin can delete conferences even after they start
    if (req.user.role === 'professor' && new Date() >= new Date(conference.startDate)) {
      return res.status(400).json({ message: "Cannot delete a conference that has already started" });
    }

    // Check permissions: Professors can only delete their own conferences, Events Office and Admin can delete any
    if (req.user.role === 'professor' && conference.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this conference" });
    }

    // Check if there are any registrations for this conference
    const { Registration } = await import('../models/Registration.js');
    const registrationCount = await Registration.countDocuments({ event: req.params.id });
    
    if (registrationCount > 0) {
      return res.status(400).json({ 
        message: `Cannot delete conference. ${registrationCount} people are already registered for this event.` 
      });
    }

    await Event.findByIdAndDelete(req.params.id);

    res.json({ message: "Conference deleted successfully" });
  } catch (err) {
    next(err);
  }
};
