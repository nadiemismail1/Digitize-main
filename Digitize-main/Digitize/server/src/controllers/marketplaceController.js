import { MarketplaceItem } from '../models/MarketplaceItem.js';
import { MarketplaceMeetup } from '../models/MarketplaceMeetup.js';

const getDisplayName = (user) => user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || user?.email || 'Student';

const uploadDir = path.join(process.cwd(), 'uploads', 'marketplace');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const base = `item-${req.user.id}-${Date.now()}`;
    cb(null, base + ext);
  }
});

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp/;
  const extOk = allowed.test(path.extname(file.originalname).toLowerCase());
  const mimeOk = allowed.test(file.mimetype);
  if (extOk && mimeOk) return cb(null, true);
  cb(new Error('Only image uploads are allowed'));
};

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter
});

export const listItems = async (req, res, next) => {
  try {
    const { search, mine } = req.query;
    const query = {};

    if (mine === 'true') {
      query.seller = req.user.id;
    } else {
      query.status = { $in: ['available', 'reserved'] };
    }

    if (search) {
      const regex = new RegExp(search, 'i');
      query.$or = [
        { title: regex },
        { description: regex },
        { category: regex }
      ];
    }

    const items = await MarketplaceItem.find(query)
      .sort({ createdAt: -1 })
      .populate('seller', 'firstName lastName name email studentOrStaffId role');

    res.json(items.map(item => ({
      ...item.toObject(),
      sellerName: getDisplayName(item.seller)
    })));
  } catch (err) {
    next(err);
  }
};

export const getItem = async (req, res, next) => {
  try {
    const item = await MarketplaceItem.findById(req.params.id)
      .populate('seller', 'firstName lastName name email studentOrStaffId role');

    if (!item) return res.status(404).json({ message: 'Listing not found' });

    res.json({
      ...item.toObject(),
      sellerName: getDisplayName(item.seller)
    });
  } catch (err) {
    next(err);
  }
};

export const createItem = [
  upload.single('photo'),
  async (req, res, next) => {
    try {
      const { title, description, price, condition, category, pickupLocation } = req.body;

      if (!title || !pickupLocation || price === undefined) {
        return res.status(400).json({ message: 'Title, price, and pickup location are required' });
      }

      const item = await MarketplaceItem.create({
        title: title.trim(),
        description,
        price: Number(price),
        condition: condition || 'good',
        category: category || 'General',
        pickupLocation: pickupLocation.trim(),
        seller: req.user.id,
        photoUrl: req.file ? '/uploads/marketplace/' + req.file.filename : undefined
      });

      res.status(201).json(item);
    } catch (err) {
      next(err);
    }
  }
];

export const updateItemStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ['available', 'reserved', 'sold', 'removed'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const item = await MarketplaceItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Listing not found' });
    if (item.seller.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You can only update your own listings' });
    }

    item.status = status;
    await item.save();
    res.json(item);
  } catch (err) {
    next(err);
  }
};

export const createMeetupRequest = async (req, res, next) => {
  try {
    const { proposedTime, location, message } = req.body;
    const item = await MarketplaceItem.findById(req.params.id);

    if (!item) return res.status(404).json({ message: 'Listing not found' });
    if (item.status === 'sold' || item.status === 'removed') {
      return res.status(400).json({ message: 'This item is no longer available' });
    }
    if (item.seller.toString() === req.user.id) {
      return res.status(400).json({ message: 'You cannot schedule a meetup for your own listing' });
    }
    if (!proposedTime || !location) {
      return res.status(400).json({ message: 'Proposed time and location are required' });
    }

    const meetup = await MarketplaceMeetup.create({
      item: item._id,
      buyer: req.user.id,
      seller: item.seller,
      proposedTime,
      location,
      message
    });

    res.status(201).json(meetup);
  } catch (err) {
    next(err);
  }
};

export const listMeetups = async (req, res, next) => {
  try {
    const selling = await MarketplaceMeetup.find({ seller: req.user.id })
      .sort({ createdAt: -1 })
      .populate('item', 'title price status pickupLocation seller')
      .populate('buyer', 'firstName lastName name email studentOrStaffId');

    const buying = await MarketplaceMeetup.find({ buyer: req.user.id })
      .sort({ createdAt: -1 })
      .populate('item', 'title price status pickupLocation seller')
      .populate('seller', 'firstName lastName name email studentOrStaffId');

    res.json({
      selling: selling.map(m => ({
        ...m.toObject(),
        buyerName: getDisplayName(m.buyer)
      })),
      buying: buying.map(m => ({
        ...m.toObject(),
        sellerName: getDisplayName(m.seller)
      }))
    });
  } catch (err) {
    next(err);
  }
};

export const updateMeetupStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ['pending', 'accepted', 'declined', 'completed', 'cancelled'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const meetup = await MarketplaceMeetup.findById(req.params.id);
    if (!meetup) return res.status(404).json({ message: 'Meetup not found' });

    const isSeller = meetup.seller.toString() === req.user.id;
    const isBuyer = meetup.buyer.toString() === req.user.id;

    if (['accepted', 'declined', 'completed'].includes(status) && !isSeller) {
      return res.status(403).json({ message: 'Only the seller can update this request' });
    }
    if (status === 'cancelled' && !isBuyer) {
      return res.status(403).json({ message: 'Only the buyer can cancel this request' });
    }

    meetup.status = status;

    const item = await MarketplaceItem.findById(meetup.item);
    if (status === 'accepted' && item && item.status !== 'sold') {
      item.status = 'reserved';
      await item.save();
    }
    if (status === 'completed' && item) {
      item.status = 'sold';
      await item.save();
    }
    if (['declined', 'cancelled'].includes(status) && item && item.status !== 'sold') {
      item.status = 'available';
      await item.save();
    }

    await meetup.save();
    res.json(meetup);
  } catch (err) {
    next(err);
  }
};
import multer from 'multer';
import path from 'path';
import fs from 'fs';
