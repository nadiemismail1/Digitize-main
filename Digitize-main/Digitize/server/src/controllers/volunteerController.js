import VolunteerApplication from '../models/VolunteerApplication.js';
import { Event } from '../models/Event.js';
import { User } from '../models/User.js';
import { createNotificationForRoles } from './notificationController.js';

export async function applyForEvent(req, res, next) {
    try {
        const { eventId, requestedRole, statement } = req.body;
        const userId = req.user.id;

        const event = await Event.findById(eventId);
        if (!event) return res.status(404).json({ message: 'Event not found' });
        if (!event.acceptsVolunteers) return res.status(400).json({ message: 'Event does not accept volunteers' });

        const existingApp = await VolunteerApplication.findOne({ event: eventId, student: userId });
        if (existingApp) return res.status(400).json({ message: 'Already applied' });

        const application = new VolunteerApplication({
            event: eventId,
            student: userId,
            requestedRole,
            statement
        });
        await application.save();

        res.status(201).json({ success: true, application });
    } catch (err) { next(err); }
}

export async function getMyApplications(req, res, next) {
    try {
        const userId = req.user.id;
        const applications = await VolunteerApplication.find({ student: userId })
            .populate('event', 'title startDate location')
            .sort({ createdAt: -1 });
        res.json({ applications });
    } catch (err) { next(err); }
}

export async function getEventApplications(req, res, next) {
    try {
        const { eventId } = req.params;
        const applications = await VolunteerApplication.find({ event: eventId })
            .populate('student', 'name email universityId studentOrStaffId')
            .sort({ createdAt: 1 });
        res.json({ applications });
    } catch (err) { next(err); }
}

export async function updateApplicationStatus(req, res, next) {
    try {
        const { id } = req.params;
        const { status, assignedRole, notes } = req.body;

        const application = await VolunteerApplication.findById(id);
        if (!application) return res.status(404).json({ message: 'Application not found' });

        if (status) application.status = status;
        if (assignedRole !== undefined) application.assignedRole = assignedRole;
        if (notes !== undefined) application.notes = notes;

        await application.save();

        // Notify student if approved
        if (status === 'approved') {
            try {
                const event = await Event.findById(application.event);
                await createNotificationForRoles([application.student], { // Pass user ID directly, helper handles array of IDs too or we can use createNotification
                    type: 'other',
                    title: 'Volunteer Application Accepted!',
                    message: `You have been accepted as a volunteer for "${event.title}"${assignedRole ? ` as ${assignedRole}` : ''}.`,
                    link: `/my-volunteer-applications`,
                    metadata: {
                        applicationId: application._id,
                        eventId: event._id
                    }
                });
            } catch (error) {
                console.error('Failed to send acceptance notification:', error);
            }
        }

        res.json({ success: true, application });
    } catch (err) { next(err); }
}

export async function getVolunteerOpportunities(req, res, next) {
    try {
        const events = await Event.find({
            acceptsVolunteers: true,
            startDate: { $gt: new Date() }
        }).select('title startDate location description type volunteerRoles');
        res.json({ events });
    } catch (err) { next(err); }
}

export async function addVolunteerRole(req, res, next) {
    try {
        const { eventId, title, description } = req.body;
        const event = await Event.findById(eventId);
        if (!event) return res.status(404).json({ message: 'Event not found' });

        event.acceptsVolunteers = true; // Automatically enable
        event.volunteerRoles.push({ title, description, isOpen: true });
        await event.save();

        // Notify students about the new opportunity
        try {
            await createNotificationForRoles(['student'], {
                type: 'event_updated', // or a new type 'volunteer_opportunity' if supported, but 'event_updated' is safe
                title: 'New Volunteer Opportunity',
                message: `New role "${title}" added for event "${event.title}"`,
                link: `/volunteer-opportunities`, // Direct them to the opportunities page
                metadata: {
                    eventId: event._id,
                    roleTitle: title
                }
            });
        } catch (error) {
            console.error('Failed to send volunteer notification:', error);
            // Don't fail the request if notification fails
        }

        res.json({ success: true, event });
    } catch (err) { next(err); }
}

export async function toggleRoleStatus(req, res, next) {
    try {
        const { eventId, roleId } = req.body;
        const event = await Event.findById(eventId);
        if (!event) return res.status(404).json({ message: 'Event not found' });

        const role = event.volunteerRoles.id(roleId);
        if (!role) return res.status(404).json({ message: 'Role not found' });

        role.isOpen = !role.isOpen;
        await event.save();

        res.json({ success: true, role });
    } catch (err) { next(err); }
}
