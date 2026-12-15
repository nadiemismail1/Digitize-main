import BazaarApplication from '../models/BazaarApplication.js';
import BoothApplication from '../models/BoothApplication.js';
import { processWorkshopCertificates } from '../jobs/workshopCertificates.js';
import { User } from '../models/User.js';

// Get all pending vendor requests (bazaars and booths)
export const getPendingVendorRequests = async (req, res, next) => {
  try {
    const bazaarApplications = await BazaarApplication.find({ status: 'pending' })
      .populate('bazaar', 'title location startDate endDate')
      .populate('vendor', 'name email companyName');

    const boothApplications = await BoothApplication.find({ status: 'pending' })
      .populate('vendor', 'name email companyName');

    const requests = {
      bazaars: bazaarApplications,
      booths: boothApplications,
    };

    res.json(requests);
  } catch (err) {
    next(err);
  }
};

// ADMIN: trigger processing of workshop certificates (useful for testing)
export const runCertificateJob = async (req, res, next) => {
  try {
    const result = await processWorkshopCertificates();
    res.json({ message: 'Certificate job run', result });
  } catch (err) {
    next(err);
  }
};

// ADMIN: Top up a user's wallet balance
export const topUpWallet = async (req, res, next) => {
  try {
    const { userId, amount } = req.body || {};
    const amt = Number(amount);
    if (!userId) return res.status(400).json({ message: 'userId is required' });
    if (!Number.isFinite(amt) || amt <= 0) return res.status(400).json({ message: 'amount must be a positive number' });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.walletBalance = Number(user.walletBalance || 0) + amt;
    await user.save();

    res.json({ userId: user._id.toString(), walletBalance: user.walletBalance });
  } catch (err) { next(err); }
};
