import Notification from '../models/Notification.js';
import { User } from '../models/User.js';
import { sendToUser } from '../lib/notificationSSE.js';

// Create notification for specific users
export const createNotification = async (userIds, notificationData) => {
  try {
    const notifications = userIds.map(userId => ({
      user: userId,
      ...notificationData
    }));
    const res = await Notification.insertMany(notifications);
    console.log('[notifications] inserted', res.length);

    // Attempt to push real-time SSE notification to connected clients
    try {
      for (const doc of res) {
        try {
          sendToUser(String(doc.user), { type: doc.type, title: doc.title, message: doc.message, metadata: doc.metadata, createdAt: doc.createdAt });
        } catch (pushErr) {
          // log but don't fail the API
          console.error('[notifications] SSE push error for user', String(doc.user), pushErr);
        }
      }
    } catch (outerErr) {
      console.error('[notifications] SSE push iteration failed', outerErr);
    }

    return res;
  } catch (err) {
    console.error('Error creating notifications:', err);
  }
};

// Create notification for users with specific roles
export const createNotificationForRoles = async (roles, notificationData) => {
  try {
    const users = await User.find({ 
      role: { $in: roles },
      status: 'active'
    }).select('_id');
    
    const userIds = users.map(u => u._id);
    console.log('[notifications] createNotificationForRoles - roles=', roles, 'found=', userIds.length);
    if (userIds.length > 0) {
      const inserted = await createNotification(userIds, notificationData);
      // attempt to push to connected SSE clients
      try {
        for (const uid of userIds) {
          sendToUser(String(uid), { type: notificationData.type, title: notificationData.title, message: notificationData.message, metadata: notificationData.metadata, createdAt: new Date() });
        }
      } catch (pushErr) {
        console.error('[notifications] SSE push error:', pushErr);
      }
      return inserted;
    }

    // No users found for requested roles. Log and fallback to admins so someone is alerted.
    console.warn('[notifications] No active users found for roles:', roles, 'falling back to admins');
    const admins = await User.find({ role: { $in: ['admin', 'eventOffice'] }, status: 'active' }).select('_id');
    const adminIds = admins.map(a => a._id);
    if (adminIds.length > 0) {
      const inserted = await createNotification(adminIds, {
        ...notificationData,
        title: `[FALLBACK] ${notificationData.title}`
      });
      try {
        for (const uid of adminIds) {
          sendToUser(String(uid), { type: notificationData.type, title: notificationData.title, message: notificationData.message, metadata: notificationData.metadata, createdAt: new Date() });
        }
      } catch (pushErr) {
        console.error('[notifications] SSE push error (fallback):', pushErr);
      }
      return inserted;
    }
    console.warn('[notifications] No admins found to fallback to either.');
  } catch (err) {
    console.error('Error creating notifications for roles:', err);
  }
};

// Get user's notifications
export const getUserNotifications = async (req, res, next) => {
  try {
    const { unreadOnly = false } = req.query;
    const query = { user: req.user.id };
    
    if (unreadOnly === 'true') {
      query.read = false;
    }
    
    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(50);
    
    res.json(notifications);
  } catch (err) {
    next(err);
  }
};

// Get unread count
export const getUnreadCount = async (req, res, next) => {
  try {
    const count = await Notification.countDocuments({
      user: req.user.id,
      read: false
    });
    res.json({ count });
  } catch (err) {
    next(err);
  }
};

// Mark notification as read
export const markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findOneAndUpdate(
      { _id: id, user: req.user.id },
      { read: true, readAt: new Date() },
      { new: true }
    );
    
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    
    res.json(notification);
  } catch (err) {
    next(err);
  }
};

// Mark all notifications as read
export const markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { user: req.user.id, read: false },
      { read: true, readAt: new Date() }
    );
    res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    next(err);
  }
};


