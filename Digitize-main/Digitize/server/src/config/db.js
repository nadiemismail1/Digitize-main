import mongoose from 'mongoose';

export async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb+srv://mouradayman321_db_user:Mm123456@cluster0.arzxy0s.mongodb.net/';
  if (!process.env.MONGO_URI) {
    console.warn('[connectDB] MONGO_URI not set. Using local default:', uri);
  }
  try {
    await mongoose.connect(uri, { autoIndex: true });
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error', err.message);
    process.exit(1);
  }
}
