import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Event } from './src/models/Event.js';

dotenv.config();

async function checkEvents() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to DB');

        const events = await Event.find({});
        console.log(`Total events: ${events.length}`);

        const typeCounts = {};
        events.forEach(e => {
            typeCounts[e.type] = (typeCounts[e.type] || 0) + 1;
            console.log(`- ${e.title} (${e.type}) [Archived: ${e.archived}]`);
        });

        console.log('Counts by type:', typeCounts);

        await mongoose.disconnect();
    } catch (err) {
        console.error(err);
    }
}

checkEvents();
