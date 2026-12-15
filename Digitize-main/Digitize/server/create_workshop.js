import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Event } from './src/models/Event.js';

dotenv.config();

async function createWorkshop() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to DB');

        const workshop = await Event.create({
            title: 'Intro to AI Workshop',
            type: 'workshop',
            startDate: new Date(Date.now() + 86400000 * 5), // 5 days from now
            endDate: new Date(Date.now() + 86400000 * 6),
            location: 'C3.101',
            description: 'Learn the basics of AI.',
            registrationDeadline: new Date(Date.now() + 86400000 * 4),
            capacity: 50,
            price: 0,
            shortDescription: 'AI Basics',
            fullAgenda: '1. Intro 2. ML 3. DL',
            facultyResponsible: 'CS',
            workshopStatus: 'approved',
            status: 'published'
        });

        console.log('Workshop created:', workshop.title);

        await mongoose.disconnect();
    } catch (err) {
        console.error(err);
    }
}

createWorkshop();
