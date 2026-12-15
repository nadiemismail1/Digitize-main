import StudyRoomSession from '../models/StudyRoomSession.js';
import { User } from '../models/User.js';
import Joi from 'joi';

// Configuration: Rooms per building
const BUILDING_CONFIG = {
    'B': ['B101', 'B102', 'B103', 'B104', 'B105'],
    'C': ['C101', 'C102', 'C103', 'C104', 'C105'],
    'D': ['D101', 'D102', 'D103', 'D104', 'D105']
};

export async function ensureDailySessions(req, res, next) {
    try {
        const { date } = req.body; // YYYY-MM-DD
        if (!date) return res.status(400).json({ message: 'Date is required' });

        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);

        // Check if sessions already exist for this day (optimization)
        const existing = await StudyRoomSession.findOne({
            start: { $gte: startOfDay, $lt: new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000) }
        });

        if (existing) {
            return res.json({ message: 'Sessions already exist' });
        }

        const sessionsToCreate = [];
        const buildings = Object.keys(BUILDING_CONFIG);

        // Hours: 6 AM to 9 PM (21:00) -> Last slot starts at 20:00 (8 PM) or 21:00? 
        // Requirement: "6am till 9 pm". Usually means 9pm is closing time. So last slot is 8pm-9pm.
        // Let's assume 6:00 to 21:00 (inclusive of 21:00 start? or end at 21:00?)
        // "till 9 pm" usually implies end. So slots: 6, 7, ..., 20.

        for (const b of buildings) {
            const rooms = BUILDING_CONFIG[b];
            for (const r of rooms) {
                for (let hour = 6; hour < 21; hour++) {
                    const d = new Date(startOfDay);
                    d.setHours(hour, 0, 0, 0);
                    sessionsToCreate.push({
                        building: b,
                        room: r,
                        start: d,
                        isBooked: false
                    });
                }
            }
        }

        // Bulk write for performance, ignoring duplicates if any race condition
        try {
            await StudyRoomSession.insertMany(sessionsToCreate, { ordered: false });
        } catch (e) {
            // Ignore duplicate key errors
        }

        res.json({ message: 'Sessions generated', count: sessionsToCreate.length });
    } catch (err) { next(err); }
}

export async function getSessions(req, res, next) {
    try {
        const { date, building } = req.query;
        if (!date) return res.status(400).json({ message: 'Date is required' });

        const start = new Date(date);
        start.setHours(0, 0, 0, 0);
        const end = new Date(start);
        end.setDate(end.getDate() + 1);

        const query = { start: { $gte: start, $lt: end } };
        if (building && building !== 'all') {
            query.building = building;
        }

        const sessions = await StudyRoomSession.find(query).sort({ start: 1, room: 1 });
        res.json({ sessions });
    } catch (err) { next(err); }
}

export async function bookSession(req, res, next) {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const user = await User.findById(userId);

        if (!user || user.role !== 'student') {
            return res.status(403).json({ message: 'Only students can book study rooms' });
        }

        const session = await StudyRoomSession.findById(id);
        if (!session) return res.status(404).json({ message: 'Session not found' });

        if (session.isBooked) return res.status(409).json({ message: 'Room already booked' });
        if (new Date(session.start) < new Date()) return res.status(400).json({ message: 'Cannot book past sessions' });

        session.isBooked = true;
        session.bookedBy = user._id;
        session.studentName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name;
        session.studentId = user.studentOrStaffId || user.universityId;
        await session.save();

        res.json({ success: true, session });
    } catch (err) { next(err); }
}

export async function cancelSession(req, res, next) {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const session = await StudyRoomSession.findById(id);
        if (!session) return res.status(404).json({ message: 'Session not found' });

        if (!session.isBooked) return res.status(400).json({ message: 'Session is not booked' });

        // Allow cancellation if user is the booker OR user is admin
        const isAdmin = req.user.role === 'admin';
        if (!isAdmin && session.bookedBy.toString() !== userId) {
            return res.status(403).json({ message: 'You can only cancel your own bookings' });
        }

        if (new Date(session.start) < new Date() && !isAdmin) {
            return res.status(400).json({ message: 'Cannot cancel past sessions' });
        }

        session.isBooked = false;
        session.bookedBy = undefined;
        session.studentName = undefined;
        session.studentId = undefined;
        await session.save();

        res.json({ success: true });
    } catch (err) { next(err); }
}

export async function getAllActivity(req, res, next) {
    try {
        // For admin: list all booked sessions, maybe paginated or filtered by date
        const { date } = req.query;
        const query = { isBooked: true };

        if (date) {
            const start = new Date(date);
            start.setHours(0, 0, 0, 0);
            const end = new Date(start);
            end.setDate(end.getDate() + 1);
            query.start = { $gte: start, $lt: end };
        }

        const sessions = await StudyRoomSession.find(query)
            .populate('bookedBy', 'name email universityId')
            .sort({ start: -1 });

        res.json({ sessions });
    } catch (err) { next(err); }
}
