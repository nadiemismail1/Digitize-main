import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';

async function seedUsers() {
  try {
    await connectDB();
    
    // Check if professor already exists
    const existingProfessor = await User.findOne({ email: 'professor@guc.edu.eg' });
    if (existingProfessor) {
      console.log('Professor account already exists');
      return;
    }

    // Create professor account
    const hashedPassword = await bcrypt.hash('professor123', 10);
    
    const professor = new User({
      firstName: 'Test',
      lastName: 'Professor',
      email: 'professor@guc.edu.eg',
      password: hashedPassword,
      role: 'professor',
      studentOrStaffId: 'PROF001',
      status: 'active',
      isVerified: true
    });

    await professor.save();
    console.log('✅ Professor account created successfully');
    console.log('Email: professor@guc.edu.eg');
    console.log('Password: professor123');
    
    // Create events office account if it doesn't exist
    const existingEventsOffice = await User.findOne({ email: 'events@guc.edu.eg' });
    if (!existingEventsOffice) {
      const eventsOffice = new User({
        firstName: 'Events',
        lastName: 'Office',
        email: 'events@guc.edu.eg',
        password: await bcrypt.hash('events123', 10),
        role: 'eventOffice',
        studentOrStaffId: 'EVENTS001',
        status: 'active',
        isVerified: true
      });
      
      await eventsOffice.save();
      console.log('✅ Events Office account created successfully');
      console.log('Email: events@guc.edu.eg');
      console.log('Password: events123');
    }

    process.exit(0);
  } catch (error) {
    console.error('Error seeding users:', error);
    process.exit(1);
  }
}

seedUsers();
