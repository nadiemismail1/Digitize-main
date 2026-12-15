import Joi from 'joi';
import { VendorPoll } from '../models/VendorPoll.js';
import { User } from '../models/User.js';

const createPollSchema = Joi.object({
  title: Joi.string().min(3).max(200).required(),
  description: Joi.string().allow('').optional(),
  durationStart: Joi.date().required(),
  durationEnd: Joi.date().min(Joi.ref('durationStart')).required(),
  vendors: Joi.array()
    .items(
      Joi.object({
        vendor: Joi.string().required(),
        boothSize: Joi.string().valid('2x2', '4x4', 'custom').default('2x2'),
        note: Joi.string().allow('').optional()
      })
    )
    .min(2)
    .required()
});

export async function createVendorPoll(req, res, next) {
  try {
    const { value, error } = createPollSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    // Ensure vendors exist and are vendor accounts
    const vendorIds = value.vendors.map((v) => v.vendor);
    const vendors = await User.find({ _id: { $in: vendorIds }, role: 'vendor' }).select('_id');
    if (vendors.length !== vendorIds.length) {
      return res.status(400).json({ message: 'One or more vendors are invalid' });
    }

    const poll = await VendorPoll.create({
      title: value.title,
      description: value.description,
      durationStart: value.durationStart,
      durationEnd: value.durationEnd,
      vendors: value.vendors,
      createdBy: req.user?.id
    });

    await poll.populate('vendors.vendor', 'companyName email');
    res.status(201).json({ poll });
  } catch (err) {
    next(err);
  }
}

export async function listVendorPolls(req, res, next) {
  try {
    const { status = 'open' } = req.query;
    const polls = await VendorPoll.find({ status })
      .sort({ createdAt: -1 })
      .populate('vendors.vendor', 'companyName email')
      .lean();
    res.json({ polls });
  } catch (err) {
    next(err);
  }
}

export async function voteVendorPoll(req, res, next) {
  try {
    const schema = Joi.object({ vendorId: Joi.string().required() });
    const { value, error } = schema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    const poll = await VendorPoll.findById(req.params.id);
    if (!poll) return res.status(404).json({ message: 'Poll not found' });
    if (poll.status !== 'open') return res.status(400).json({ message: 'Poll is closed' });

    // Prevent duplicate voting
    const alreadyVoted = poll.votes.some((v) => String(v.user) === String(req.user.id));
    if (alreadyVoted) {
      return res.status(409).json({ message: 'You have already voted in this poll' });
    }

    const option = poll.vendors.find((opt) => String(opt.vendor) === String(value.vendorId));
    if (!option) {
      return res.status(400).json({ message: 'Vendor is not part of this poll' });
    }

    option.votes = (option.votes || 0) + 1;
    poll.votes.push({ user: req.user.id, vendor: value.vendorId, votedAt: new Date() });
    await poll.save();
    await poll.populate('vendors.vendor', 'companyName email');

    res.json({ poll });
  } catch (err) {
    next(err);
  }
}

export async function closeVendorPoll(req, res, next) {
  try {
    const poll = await VendorPoll.findById(req.params.id);
    if (!poll) return res.status(404).json({ message: 'Poll not found' });
    if (poll.status === 'closed') return res.json({ poll });

    poll.status = 'closed';
    await poll.save();
    await poll.populate('vendors.vendor', 'companyName email');
    res.json({ poll });
  } catch (err) {
    next(err);
  }
}
