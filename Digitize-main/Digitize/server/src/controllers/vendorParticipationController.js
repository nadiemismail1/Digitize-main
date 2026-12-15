import BazaarApplication from '../models/BazaarApplication.js';
import BoothApplication from '../models/BoothApplication.js';
import { Event } from '../models/Event.js';

// Get vendor's upcoming participations (accepted bazaars and booth setups)
export const getVendorParticipations = async (req, res, next) => {
  try {
    const vendorId = req.user.id;
    const currentDate = new Date();

    // Get accepted bazaar applications with upcoming events
    const approvedBazaarApplications = await BazaarApplication.find({
      vendor: vendorId,
      status: 'approved'
    }).populate({
      path: 'bazaar',
      match: {
        startDate: { $gte: currentDate } // Only upcoming bazaars
      }
    }).lean();

    // Filter out bazaars that don't exist (null after populate)
    const validApprovedBazaarApplications = approvedBazaarApplications.filter(app => app.bazaar !== null);

    // Get pending bazaar applications (regardless of event date)
    const pendingBazaarApplications = await BazaarApplication.find({
      vendor: vendorId,
      status: 'pending'
    }).populate('bazaar').lean();

    // Filter out bazaars that don't exist (null after populate)
    const validPendingBazaarApplications = pendingBazaarApplications.filter(app => app.bazaar !== null);

    // Get accepted booth applications with upcoming setup dates
    const boothApplications = await BoothApplication.find({
      vendor: vendorId,
      status: { $in: ['approved', 'active'] },
      $or: [
        { setupDate: { $gte: currentDate } }, // Upcoming setup
        { endDate: { $gte: currentDate } } // Currently active
      ]
    }).lean();

    // Transform bazaar applications for frontend
    const upcomingBazaars = validApprovedBazaarApplications.map(app => ({
      id: app._id,
      type: 'bazaar',
      title: app.bazaar.title,
      description: app.bazaar.description,
      location: app.bazaar.location,
      startDate: app.bazaar.startDate,
      endDate: app.bazaar.endDate,
      registrationDeadline: app.bazaar.registrationDeadline,
      boothSize: app.boothSize,
      attendingIndividuals: app.attendingIndividuals,
      appliedAt: app.appliedAt,
      status: app.status,
      notes: app.notes,
      adminNotes: app.adminNotes,
      feeAmount: app.feeAmount,
      paymentStatus: app.paymentStatus,
      paymentDueAt: app.paymentDueAt,
      paidAt: app.paidAt
    }));

    const pendingBazaars = validPendingBazaarApplications.map(app => ({
      id: app._id,
      type: 'bazaar',
      title: app.bazaar.title,
      description: app.bazaar.description,
      location: app.bazaar.location,
      startDate: app.bazaar.startDate,
      endDate: app.bazaar.endDate,
      registrationDeadline: app.bazaar.registrationDeadline,
      boothSize: app.boothSize,
      attendingIndividuals: app.attendingIndividuals,
      appliedAt: app.appliedAt,
      status: app.status,
      notes: app.notes,
      adminNotes: app.adminNotes
    }));

    // Transform booth applications for frontend
    const upcomingBooths = boothApplications.map(app => ({
      id: app._id,
      type: 'booth',
      title: 'Campus Booth Setup',
      description: `Booth setup in ${app.location.zone}`,
      location: app.location.zone,
      coordinates: app.location.coordinates,
      setupDate: app.setupDate,
      endDate: app.endDate,
      duration: app.duration,
      boothSize: app.boothSize,
      attendingIndividuals: app.attendingIndividuals,
      appliedAt: app.appliedAt,
      status: app.status,
      notes: app.notes,
      adminNotes: app.adminNotes,
      isActive: app.isActive,
      feeAmount: app.feeAmount,
      paymentStatus: app.paymentStatus,
      paymentDueAt: app.paymentDueAt,
      paidAt: app.paidAt
    }));

    // Combine and sort all participations by date
    const allParticipations = [...upcomingBazaars, ...pendingBazaars, ...upcomingBooths]
      .sort((a, b) => {
        const dateA = new Date(a.startDate || a.setupDate);
        const dateB = new Date(b.startDate || b.setupDate);
        return dateA - dateB;
      });

    // Group by status for better organization
    const groupedParticipations = {
      pending: allParticipations.filter(p => p.status === 'pending'),
      upcoming: allParticipations.filter(p => 
        new Date(p.startDate || p.setupDate) > currentDate && p.status === 'approved'
      ),
      active: allParticipations.filter(p => p.status === 'active' || p.isActive),
      completed: allParticipations.filter(p => 
        new Date(p.endDate) < currentDate || p.status === 'completed'
      )
    };

    res.json({
      participations: allParticipations,
      grouped: groupedParticipations,
      summary: {
        total: allParticipations.length,
        pending: groupedParticipations.pending.length,
        upcoming: groupedParticipations.upcoming.length,
        active: groupedParticipations.active.length,
        completed: groupedParticipations.completed.length
      }
    });
  } catch (err) {
    next(err);
  }
};

// Get vendor's participation statistics
export const getVendorStats = async (req, res, next) => {
  try {
    const vendorId = req.user.id;
    const currentDate = new Date();

    // Count bazaar participations
    const bazaarStats = await BazaarApplication.aggregate([
      { $match: { vendor: vendorId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Count booth participations
    const boothStats = await BoothApplication.aggregate([
      { $match: { vendor: vendorId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Calculate total revenue potential (this would be based on your business logic)
    const totalBazaars = await BazaarApplication.countDocuments({
      vendor: vendorId,
      status: { $in: ['approved', 'active', 'completed'] }
    });

    const totalBooths = await BoothApplication.countDocuments({
      vendor: vendorId,
      status: { $in: ['approved', 'active', 'completed'] }
    });

    res.json({
      bazaarStats: bazaarStats.reduce((acc, stat) => {
        acc[stat._id] = stat.count;
        return acc;
      }, {}),
      boothStats: boothStats.reduce((acc, stat) => {
        acc[stat._id] = stat.count;
        return acc;
      }, {}),
      totals: {
        totalBazaars,
        totalBooths,
        totalParticipations: totalBazaars + totalBooths
      }
    });
  } catch (err) {
    next(err);
  }
};

// Get vendor's pending and rejected requests for upcoming events
export const getVendorRequests = async (req, res, next) => {
  try {
    const vendorId = req.user.id;
    const currentDate = new Date();

    // Get pending and rejected bazaar applications with upcoming events
    const bazaarApplications = await BazaarApplication.find({
      vendor: vendorId,
      status: { $in: ['pending', 'rejected'] }
    }).populate({
      path: 'bazaar',
      match: {
        startDate: { $gte: currentDate } // Only upcoming bazaars
      }
    }).lean();

    // Filter out bazaars that don't exist (null after populate)
    const validBazaarApplications = bazaarApplications.filter(app => app.bazaar !== null);

    // Get pending and rejected booth applications with upcoming setup dates
    const boothApplications = await BoothApplication.find({
      vendor: vendorId,
      status: { $in: ['pending', 'rejected'] },
      $or: [
        { setupDate: { $gte: currentDate } }, // Upcoming setup
        { status: 'pending' } // Pending applications (regardless of date)
      ]
    }).lean();

    // Transform bazaar applications for frontend
    const bazaarRequests = validBazaarApplications.map(app => ({
      id: app._id,
      type: 'bazaar',
      title: app.bazaar.title,
      description: app.bazaar.description,
      location: app.bazaar.location,
      startDate: app.bazaar.startDate,
      endDate: app.bazaar.endDate,
      registrationDeadline: app.bazaar.registrationDeadline,
      boothSize: app.boothSize,
      attendingIndividuals: app.attendingIndividuals,
      appliedAt: app.appliedAt,
      status: app.status,
      notes: app.notes,
      adminNotes: app.adminNotes,
      reviewedAt: app.reviewedAt
    }));

    // Transform booth applications for frontend
    const boothRequests = boothApplications.map(app => ({
      id: app._id,
      type: 'booth',
      title: 'Campus Booth Setup',
      description: `Booth setup in ${app.location.zone}`,
      location: app.location.zone,
      coordinates: app.location.coordinates,
      setupDate: app.setupDate,
      endDate: app.endDate,
      duration: app.duration,
      boothSize: app.boothSize,
      attendingIndividuals: app.attendingIndividuals,
      appliedAt: app.appliedAt,
      status: app.status,
      notes: app.notes,
      adminNotes: app.adminNotes,
      reviewedAt: app.reviewedAt
    }));

    // Combine and sort all requests by applied date (most recent first)
    const allRequests = [...bazaarRequests, ...boothRequests]
      .sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));

    // Group by status for better organization
    const groupedRequests = {
      pending: allRequests.filter(r => r.status === 'pending'),
      rejected: allRequests.filter(r => r.status === 'rejected')
    };

    // Calculate summary statistics
    const summary = {
      total: allRequests.length,
      pending: groupedRequests.pending.length,
      rejected: groupedRequests.rejected.length,
      bazaars: bazaarRequests.length,
      booths: boothRequests.length
    };

    res.json({
      requests: allRequests,
      grouped: groupedRequests,
      summary
    });
  } catch (err) {
    next(err);
  }
};

export const cancelVendorRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { type } = req.body;
    const vendorId = req.user.id;
    const now = new Date();

    if (!['bazaar', 'booth'].includes(type)) {
      return res.status(400).json({ message: 'Invalid request type' });
    }

    // NOTE: Once payments are implemented, verify the vendor has already paid before allowing cancellation.
    // This guard should live here to prevent bypassing client-side checks.

    if (type === 'bazaar') {
      const application = await BazaarApplication.findOne({ _id: id, vendor: vendorId });
      if (!application) {
        return res.status(404).json({ message: 'Bazaar application not found' });
      }
      if (application.status !== 'pending') {
        return res.status(400).json({ message: 'Only pending bazaar applications can be cancelled' });
      }

      const bazaar = await Event.findById(application.bazaar);
      if (!bazaar) {
        return res.status(404).json({ message: 'Bazaar not found' });
      }
      if (new Date(bazaar.startDate) <= now) {
        return res.status(400).json({ message: 'Cannot cancel after the bazaar has started' });
      }

      application.status = 'cancelled';
      application.cancelledAt = now;
      await application.save();

      return res.json({ message: 'Bazaar application cancelled successfully' });
    }

    const boothApplication = await BoothApplication.findOne({ _id: id, vendor: vendorId });
    if (!boothApplication) {
      return res.status(404).json({ message: 'Booth application not found' });
    }
    if (boothApplication.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending booth applications can be cancelled' });
    }
    if (boothApplication.setupDate && new Date(boothApplication.setupDate) <= now) {
      return res.status(400).json({ message: 'Cannot cancel after the booth setup date' });
    }

    boothApplication.status = 'cancelled';
    boothApplication.cancelledAt = now;
    boothApplication.isActive = false;
    await boothApplication.save();

    res.json({ message: 'Booth application cancelled successfully' });
  } catch (err) {
    next(err);
  }
};
