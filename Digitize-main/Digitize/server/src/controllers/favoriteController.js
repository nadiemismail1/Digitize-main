import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { Event } from '../models/Event.js';

const eventFields = 'title type startDate endDate location professorName participatingProfessors description registrationDeadline averageRating ratingCount';

function orderFavorites(favoriteIds = [], events = []) {
  const byId = new Map(events.map((event) => [event._id.toString(), event]));
  return favoriteIds
    .map((id) => byId.get(id.toString()))
    .filter(Boolean);
}

export async function listFavorites(req, res, next) {
  try {
    const user = await User.findById(req.user.id).select('favoriteEvents').lean();
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (!user.favoriteEvents || user.favoriteEvents.length === 0) {
      return res.json({ favorites: [] });
    }

    const events = await Event.find({ _id: { $in: user.favoriteEvents } })
      .select(eventFields)
      .sort({ startDate: 1 })
      .lean();

    res.json({ favorites: orderFavorites(user.favoriteEvents, events) });
  } catch (err) {
    next(err);
  }
}

export async function addFavorite(req, res, next) {
  try {
    const { eventId } = req.body;
    if (!eventId || !mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ message: 'Valid eventId required' });
    }

    const eventExists = await Event.exists({ _id: eventId });
    if (!eventExists) return res.status(404).json({ message: 'Event not found' });

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $addToSet: { favoriteEvents: eventId } },
      { new: true, select: 'favoriteEvents' }
    ).lean();

    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json({ favoriteEventIds: user.favoriteEvents.map((id) => id.toString()) });
  } catch (err) {
    next(err);
  }
}

export async function removeFavorite(req, res, next) {
  try {
    const { eventId } = req.params;
    if (!eventId || !mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ message: 'Valid eventId required' });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $pull: { favoriteEvents: eventId } },
      { new: true, select: 'favoriteEvents' }
    ).lean();

    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json({ favoriteEventIds: user.favoriteEvents.map((id) => id.toString()) });
  } catch (err) {
    next(err);
  }
}
