import dotenv from 'dotenv';
dotenv.config();

import { connectDB } from '../config/db.js';
import { Event } from '../models/Event.js';
import { User } from '../models/User.js';

async function seedEvents() {
  try {
    await connectDB();
    
    // Find an admin user to use as createdBy
    const adminUser = await User.findOne({ role: 'admin' });
    if (!adminUser) {
      console.log('No admin user found. Please create an admin first.');
      process.exit(1);
    }

    const testEvents = [
      {
        title: 'AI Workshop with Dr. Smith',
        type: 'workshop',
        startDate: new Date('2024-02-15T10:00:00Z'),
        endDate: new Date('2024-02-15T12:00:00Z'),
        location: 'Computer Science Building, Room 101',
        professorName: 'Dr. John Smith',
        status: 'published',
        createdBy: adminUser._id
      },
      {
        title: 'Spring Bazaar 2024',
        type: 'bazaar',
        startDate: new Date('2024-03-01T09:00:00Z'),
        endDate: new Date('2024-03-01T17:00:00Z'),
        location: 'Main Campus Quad',
        status: 'published',
        createdBy: adminUser._id
      },
      {
        title: 'Machine Learning Conference',
        type: 'conference',
        startDate: new Date('2024-03-20T08:00:00Z'),
        endDate: new Date('2024-03-22T18:00:00Z'),
        location: 'Conference Center',
        professorName: 'Prof. Sarah Johnson',
        status: 'published',
        createdBy: adminUser._id
      },
      {
        title: 'Career Fair Booth',
        type: 'booth',
        startDate: new Date('2024-02-28T10:00:00Z'),
        endDate: new Date('2024-02-28T16:00:00Z'),
        location: 'Student Union',
        status: 'published',
        createdBy: adminUser._id
      },
      {
        title: 'Cairo Trip',
        type: 'trip',
        startDate: new Date('2024-04-10T07:00:00Z'),
        endDate: new Date('2024-04-12T20:00:00Z'),
        location: 'Cairo, Egypt',
        status: 'published',
        createdBy: adminUser._id
      },
      {
        title: 'Web Development Workshop',
        type: 'workshop',
        startDate: new Date('2024-02-20T14:00:00Z'),
        endDate: new Date('2024-02-20T17:00:00Z'),
        location: 'Engineering Building, Lab 205',
        professorName: 'Dr. Ahmed Hassan',
        status: 'published',
        createdBy: adminUser._id
      }
    ];

    // Clear existing events (optional - remove if you want to keep existing data)
    await Event.deleteMany({});
    console.log('Cleared existing events');

    // Insert test events
    const createdEvents = await Event.insertMany(testEvents);
    console.log(`Created ${createdEvents.length} test events:`);
    
    createdEvents.forEach(event => {
      console.log(`- ${event.title} (${event.type}) - ${event.professorName || 'No professor'}`);
    });

    console.log('\nTest events created successfully!');
    console.log('You can now test the search functionality at: http://localhost:5002/search-events');
    
  } catch (error) {
    console.error('Error seeding events:', error);
  } finally {
    process.exit(0);
  }
}

seedEvents();
