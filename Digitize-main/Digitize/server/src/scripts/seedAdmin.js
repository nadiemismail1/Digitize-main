import dotenv from 'dotenv'
dotenv.config()
import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'
import { User } from '../models/User.js'

async function main() {
  await connectDB()
  
  // Create admin user
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@guc.edu.eg'
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'admin123'
  let adminUser = await User.findOne({ email: adminEmail })
  if (!adminUser) {
    const adminPasswordHash = await bcrypt.hash(adminPassword, 10)
    adminUser = await User.create({ email: adminEmail, passwordHash: adminPasswordHash, role: 'admin', firstName: 'Admin', lastName: 'User', name: 'Admin User' })
    console.log('Admin created:', adminEmail)
  } else {
    console.log('Admin exists:', adminEmail)
  }

  // Create events office user
  const eventsEmail = process.env.SEED_EVENTS_EMAIL || 'events@guc.edu.eg'
  const eventsPassword = process.env.SEED_EVENTS_PASSWORD || 'events123'
  let eventsUser = await User.findOne({ email: eventsEmail })
  if (!eventsUser) {
    const eventsPasswordHash = await bcrypt.hash(eventsPassword, 10)
    eventsUser = await User.create({ email: eventsEmail, passwordHash: eventsPasswordHash, role: 'eventOffice', firstName: 'Events', lastName: 'Office', name: 'Events Office' })
    console.log('Events Office created:', eventsEmail)
  } else {
    console.log('Events Office exists:', eventsEmail)
  }

  await mongoose.connection.close()
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})


