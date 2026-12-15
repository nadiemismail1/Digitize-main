import dotenv from 'dotenv';
dotenv.config();
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';

async function testVendorLogin() {
  try {
    await connectDB();
    
    // Find the vendor account
    const vendor = await User.findOne({ email: 'testvendor@example.com' });
    
    if (!vendor) {
      console.log('❌ Vendor account not found');
      return;
    }
    
    console.log('Testing vendor login...');
    console.log('Email: testvendor@example.com');
    console.log('Testing password: test123');
    
    // Test password
    const passwordMatch = await bcrypt.compare('test123', vendor.passwordHash);
    console.log('Password match:', passwordMatch ? '✅ YES' : '❌ NO');
    
    if (!passwordMatch) {
      console.log('\nThe password "test123" does not match the stored hash.');
      console.log('Let me update the password...');
      
      // Update the password
      const newPasswordHash = await bcrypt.hash('test123', 10);
      vendor.passwordHash = newPasswordHash;
      await vendor.save();
      
      console.log('✅ Password updated successfully');
      
      // Test again
      const newPasswordMatch = await bcrypt.compare('test123', vendor.passwordHash);
      console.log('New password match:', newPasswordMatch ? '✅ YES' : '❌ NO');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error testing vendor login:', error);
    process.exit(1);
  }
}

testVendorLogin();


