import dotenv from 'dotenv';
dotenv.config();
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';

async function seedVendor() {
  try {
    await connectDB();
    
    // Check if vendor already exists
    const existingVendor = await User.findOne({ email: 'testvendor@example.com' });
    if (existingVendor) {
      console.log('Vendor account already exists');
      console.log('Email: testvendor@example.com');
      console.log('Password: test123');
      return;
    }

    // Create vendor account
    const vendorPasswordHash = await bcrypt.hash('test123', 10);
    
    const vendor = new User({
      email: 'testvendor@example.com',
      passwordHash: vendorPasswordHash,
      role: 'vendor',
      companyName: 'Test Vendor Company',
      status: 'active',
      isEmailVerified: true
    });

    await vendor.save();
    console.log('✅ Vendor account created successfully');
    console.log('Email: testvendor@example.com');
    console.log('Password: test123');
    console.log('Company: Test Vendor Company');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding vendor:', error);
    process.exit(1);
  }
}

seedVendor();


