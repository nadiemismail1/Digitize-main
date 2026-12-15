import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import perkRoutes from './routes/perks.js';
import publicEventRoutes from './routes/publicEventRoutes.js';
import userRoutes from './routes/userRoutes.js';
import bazaarRoutes from './routes/bazaarRoutes.js'; // <-- NEW: Import Bazaar Routes
import bazaarApplicationRoutes from './routes/bazaarApplicationRoutes.js'; // <-- NEW: Import Bazaar Application Routes
import boothApplicationRoutes from './routes/boothApplicationRoutes.js'; // <-- NEW: Import Booth Application Routes
import vendorParticipationRoutes from './routes/vendorParticipationRoutes.js'; // <-- NEW: Import Vendor Participation Routes
import tripRoutes from './routes/tripRoutes.js';    // <-- NEW: Import Trip Routes
import workshopRoutes from './routes/workshopRoutes.js'; // <-- NEW: Import Workshop Routes
import conferenceRoutes from './routes/conferenceRoutes.js'; // <-- NEW: Import Conference Routes
import eventRoutes from './routes/eventRoutes.js'; // <-- NEW: Import Universal Event Routes
import gymScheduleRoutes from './routes/gymScheduleRoutes.js'; // <-- NEW: Import Gym Schedule Routes
import courtRoutes from './routes/courtRoutes.js';
import studyRoomRoutes from './routes/studyRoomRoutes.js';
import volunteerRoutes from './routes/volunteerRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';
import favoriteRoutes from './routes/favoriteRoutes.js';
import eventsOfficeRoutes from './routes/eventsOfficeRoutes.js';
import vendorLoyaltyRoutes from './routes/vendorLoyaltyRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import vendorDocumentRoutes from './routes/vendorRoutes.js';
import vendorPollRoutes from './routes/vendorPollRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import marketplaceRoutes from './routes/marketplaceRoutes.js';

const app = express();

app.use(morgan('dev'));
// Allow any localhost origin during development (Vite may hop ports)
app.use(cors({
    origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        try {
            const url = new URL(origin);
            if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
                return callback(null, true);
            }
        } catch (_) { }
        return callback(null, false);
    },
    credentials: false
}));
app.use(express.json());
app.use('/uploads', express.static('uploads'));

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/api/auth', authRoutes);
app.use('/api/perks', perkRoutes);
app.use('/api/public', publicEventRoutes);
app.use('/api/workshops', workshopRoutes);
// Since bazaarRoutes.js uses router.get("/"), the full path will be:
// /api/public/bazaars
app.use('/api/public/bazaars', bazaarRoutes);
app.use('/api/public/trips', tripRoutes);
// --------------------------------------------------------

// --- NEW: Mount Workshop Routes ---
app.use('/api/workshops', workshopRoutes);
// ---------------------------------

// --- NEW: Mount Conference Routes ---
app.use('/api/conferences', conferenceRoutes);
// -----------------------------------

// --- NEW: Mount Universal Event Routes ---
app.use('/api/events', eventRoutes);
// ----------------------------------------

// --- NEW: Mount Gym Schedule Routes ---
app.use('/api/gym', gymScheduleRoutes);
app.use('/api/courts', courtRoutes);
app.use('/api/study-rooms', studyRoomRoutes);
app.use('/api/volunteers', volunteerRoutes);
// -------------------------------------

// --- NEW: Mount Vendor Application Routes ---
app.use('/api/bazaar-applications', bazaarApplicationRoutes);
app.use('/api/booth-applications', boothApplicationRoutes);
app.use('/api/vendor', vendorParticipationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/events-office', eventsOfficeRoutes);
app.use('/api/vendor-loyalty', vendorLoyaltyRoutes);
app.use('/api/vendor-documents', vendorDocumentRoutes);
app.use('/api/vendor-polls', vendorPollRoutes);
// --------------------------------------------

app.use('/api', userRoutes);
app.use('/api', feedbackRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/marketplace', marketplaceRoutes);


// Not found
app.use((req, res, next) => {
    res.status(404).json({ message: 'Not Found' });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({ message: err.message || 'Server Error' });
});

export default app;
