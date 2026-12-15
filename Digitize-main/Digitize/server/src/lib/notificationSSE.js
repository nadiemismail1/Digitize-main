import jwt from 'jsonwebtoken';

// In-memory map from userId -> array of response objects
const clients = new Map();

export function sseHandler(req, res, next) {
  try {
    // Accept token from query param for EventSource connections
    const token = req.query?.token;
    if (!token) return res.status(401).end('Missing token');

    const secret = process.env.JWT_SECRET || 'dev_jwt_secret_do_not_use_in_prod';
    const payload = jwt.verify(token, secret);
    const userId = payload.id || payload._id || payload.userId || payload.id;
    if (!userId) return res.status(401).end('Invalid token');

    // Set headers for SSE
    res.set({
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive'
    });
    res.flushHeaders && res.flushHeaders();

    // Send a ping to confirm connection
    res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);

    // Register client
    const arr = clients.get(String(userId)) || [];
    arr.push(res);
    clients.set(String(userId), arr);

    // Cleanup on close
    req.on('close', () => {
      const list = clients.get(String(userId)) || [];
      const idx = list.indexOf(res);
      if (idx !== -1) list.splice(idx, 1);
      if (list.length) clients.set(String(userId), list);
      else clients.delete(String(userId));
    });
  } catch (err) {
    console.error('SSE connection error:', err.message || err);
    return res.status(401).end('Invalid or expired token');
  }
}

export function sendToUser(userId, payload) {
  const list = clients.get(String(userId));
  if (!list || !list.length) return false;
  const data = typeof payload === 'string' ? payload : JSON.stringify(payload);
  for (const res of list) {
    try {
      res.write(`event: notification\ndata: ${data}\n\n`);
    } catch (err) {
      // ignore individual client errors
    }
  }
  return true;
}

export function broadcast(payload) {
  const data = typeof payload === 'string' ? payload : JSON.stringify(payload);
  for (const [userId, list] of clients.entries()) {
    for (const res of list) {
      try { res.write(`event: notification\ndata: ${data}\n\n`); } catch (e) {}
    }
  }
}

export default { sseHandler, sendToUser, broadcast };
