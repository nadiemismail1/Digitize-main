import dotenv from 'dotenv'
dotenv.config()
import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'
import { User } from '../models/User.js'

async function main() {
  await connectDB()
  const targetAmount = Number(process.env.TOPUP_AMOUNT || 1000000)
  const roles = ['student','staff','ta','professor']
  const res = await User.updateMany({ role: { $in: roles } }, { $set: { walletBalance: targetAmount } })
  console.log(`Updated ${res.modifiedCount} users to walletBalance=${targetAmount}`)
  await mongoose.connection.close()
}

main().catch(err => { console.error(err); process.exit(1) })