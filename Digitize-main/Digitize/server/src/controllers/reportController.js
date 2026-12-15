import ExcelJS from 'exceljs';
import mongoose from 'mongoose';
import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';

// Export registrants for a non-conference event to .xlsx
export const exportRegistrants = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(eventId)) return res.status(400).json({ message: 'Invalid event id' });

    const event = await Event.findById(eventId).lean();
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.type === 'conference') return res.status(400).json({ message: 'Export not supported for conferences' });

    const regs = await Registration.find({ event: eventId }).sort({ createdAt: 1 }).lean();

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Registrants');

    sheet.columns = [
      { header: 'Name', key: 'name', width: 32 },
      { header: 'Email', key: 'email', width: 32 },
      { header: 'University ID', key: 'universityId', width: 20 },
      { header: 'Role', key: 'role', width: 12 },
      { header: 'Registered At', key: 'createdAt', width: 24 }
    ];

    regs.forEach((r) => {
      sheet.addRow({
        name: r.name,
        email: r.email,
        universityId: r.universityId,
        role: r.role,
        createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : ''
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="registrants_${event.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.xlsx"`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    next(err);
  }
};

// Get attendee counts and breakdown with optional filters
export const getAttendeeReport = async (req, res, next) => {
  try {
    const { eventName, eventType, startDate, endDate } = req.query;
    const filter = {};
    if (eventType) filter.type = eventType;
    if (eventName) {
      // escape regex chars in user input
      const esc = (s) => s.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&');
      filter.title = { $regex: new RegExp(esc(String(eventName).trim()), 'i') };
    }

    // Date range: find events that overlap with the provided range.
    // If both startDate and endDate provided, we want events where
    // NOT (event.endDate < startDate || event.startDate > endDate)
    if (startDate || endDate) {
      const and = [];
      if (startDate) {
        const sd = new Date(startDate);
        // event.endDate >= sd
        and.push({ endDate: { $gte: sd } });
      }
      if (endDate) {
        const ed = new Date(endDate);
        // event.startDate <= ed
        and.push({ startDate: { $lte: ed } });
      }
      if (and.length === 1) filter.$and = and;
      else if (and.length === 2) filter.$and = and;
    }

    const events = await Event.find(filter).lean();
    const rows = await Promise.all(events.map(async (e) => {
      const count = await Registration.countDocuments({ event: e._id });
      return { eventId: e._id, title: e.title, type: e.type, startDate: e.startDate, endDate: e.endDate, registrationCount: count };
    }));

    const totalAttendees = rows.reduce((s, r) => s + (r.registrationCount || 0), 0);
    res.json({ totalAttendees, events: rows });
  } catch (err) {
    next(err);
  }
};

// Sales report: revenue = event.price * registration count
export const getSalesReport = async (req, res, next) => {
  try {
    const { eventName, eventType, startDate, endDate, sort } = req.query;
    const filter = {};
    if (eventType) filter.type = eventType;
    if (eventName) {
      const esc = (s) => s.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&');
      filter.title = { $regex: new RegExp(esc(String(eventName).trim()), 'i') };
    }
    // Date overlap filtering similar to attendees report
    if (startDate || endDate) {
      const and = [];
      if (startDate) {
        const sd = new Date(startDate);
        and.push({ endDate: { $gte: sd } });
      }
      if (endDate) {
        const ed = new Date(endDate);
        and.push({ startDate: { $lte: ed } });
      }
      if (and.length >= 1) filter.$and = and;
    }

    const events = await Event.find(filter).lean();
    const rows = await Promise.all(events.map(async (e) => {
      const count = await Registration.countDocuments({ event: e._id });
      const revenue = (e.price || 0) * count;
      return { eventId: e._id, title: e.title, type: e.type, startDate: e.startDate, endDate: e.endDate, price: e.price || 0, registrationCount: count, revenue };
    }));

    let sorted = rows;
    if (sort === 'asc') sorted = rows.sort((a, b) => a.revenue - b.revenue);
    else if (sort === 'desc') sorted = rows.sort((a, b) => b.revenue - a.revenue);

    const totalRevenue = sorted.reduce((s, r) => s + (r.revenue || 0), 0);
    res.json({ totalRevenue, events: sorted });
  } catch (err) {
    next(err);
  }
};
