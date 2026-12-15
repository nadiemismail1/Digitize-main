import { MarketplaceItem } from '../models/MarketplaceItem.js';
import { MarketplaceMeetup } from '../models/MarketplaceMeetup.js';

// Admin overview: all listings + revenue (10% of sold items)
export const getMarketplaceOverview = async (req, res, next) => {
  try {
    const items = await MarketplaceItem.find({})
      .sort({ createdAt: -1 })
      .populate('seller', 'firstName lastName name email studentOrStaffId');

    const revenue = items
      .filter((i) => i.status === 'sold')
      .reduce((sum, i) => sum + Number(i.price || 0) * 0.10, 0);

    res.json({
      revenue,
      items: items.map(i => ({
        ...i.toObject(),
        sellerName: i.seller?.name || `${i.seller?.firstName || ''} ${i.seller?.lastName || ''}`.trim() || i.seller?.email
      }))
    });
  } catch (err) {
    next(err);
  }
};

// Admin can override listing status (e.g., remove inappropriate posts)
export const adminUpdateMarketplaceStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ['available', 'reserved', 'sold', 'removed'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const item = await MarketplaceItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Listing not found' });
    item.status = status;
    await item.save();
    res.json(item);
  } catch (err) {
    next(err);
  }
};

// Admin can delete a listing (and related meetups)
export const adminDeleteMarketplaceItem = async (req, res, next) => {
  try {
    const item = await MarketplaceItem.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Listing not found' });
    await MarketplaceMeetup.deleteMany({ item: item._id });
    res.json({ message: 'Listing deleted', id: req.params.id });
  } catch (err) {
    next(err);
  }
};
