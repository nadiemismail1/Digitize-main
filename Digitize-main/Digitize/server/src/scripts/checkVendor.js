import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';

async function checkVendor() {
  try {
    await connectDB();
    
    // Find the vendor account
    const vendor = await User.findOne({ email: 'testvendor@example.com' });
    
    if (!vendor) {
      console.log('❌ Vendor account not found');
      return;
    }
    
    console.log('✅ Vendor account found:');
    console.log('Email:', vendor.email);
    console.log('Role:', vendor.role);
    console.log('Status:', vendor.status);
    console.log('Email Verified:', vendor.isEmailVerified);
    console.log('Company Name:', vendor.companyName);
    console.log('Created At:', vendor.createdAt);
    
    // Check if the account can login
    const allowedRoles = ['student', 'staff', 'ta', 'professor', 'vendor', 'admin', 'eventOffice'];
    const canLogin = allowedRoles.includes(vendor.role) && 
                     vendor.status === 'active' && 
                     (vendor.role === 'admin' || vendor.role === 'eventOffice' || vendor.isEmailVerified);
    
    console.log('\nLogin Status:');
    console.log('Can Login:', canLogin ? '✅ YES' : '❌ NO');
    
    if (!canLogin) {
      console.log('\nIssues:');
      if (!allowedRoles.includes(vendor.role)) {
        console.log('- Role not in allowed roles:', vendor.role);
      }
      if (vendor.status !== 'active') {
        console.log('- Status is not active:', vendor.status);
      }
      if (vendor.role !== 'admin' && vendor.role !== 'eventOffice' && !vendor.isEmailVerified) {
        console.log('- Email not verified');
      }
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error checking vendor:', error);
    process.exit(1);
  }
}

checkVendor();


