import mongoose from 'mongoose';
import GymSchedule from '../models/GymSchedule.js';
import { User } from '../models/User.js';
import dotenv from 'dotenv';

dotenv.config();

const sampleGymSessions = [
  // December 2024 sessions
  {
    title: "Morning Yoga Flow",
    sessionType: "yoga",
    description: "Start your day with a gentle yoga flow to energize your body and mind",
    instructor: {
      name: "Sarah Johnson",
      email: "sarah.johnson@guc.edu.eg",
      phone: "+20 123 456 7890"
    },
    startTime: new Date(2024, 11, 15, 8, 0), // Dec 15, 2024, 8:00 AM
    endTime: new Date(2024, 11, 15, 9, 0),   // Dec 15, 2024, 9:00 AM
    location: "Gym Court 1",
    maxCapacity: 20,
    currentBookings: 0,
    price: 0,
    requirements: "Bring your own yoga mat and water bottle",
    equipment: ["Yoga mat", "Water bottle"],
    difficultyLevel: "beginner",
    status: "scheduled"
  },
  {
    title: "High-Intensity Pilates",
    sessionType: "pilates",
    description: "Challenging pilates session focusing on core strength and flexibility",
    instructor: {
      name: "Michael Chen",
      email: "michael.chen@guc.edu.eg",
      phone: "+20 123 456 7891"
    },
    startTime: new Date(2024, 11, 16, 10, 0), // Dec 16, 2024, 10:00 AM
    endTime: new Date(2024, 11, 16, 11, 0),   // Dec 16, 2024, 11:00 AM
    location: "Gym Court 2",
    maxCapacity: 15,
    currentBookings: 0,
    price: 0,
    requirements: "Comfortable workout clothes",
    equipment: ["Pilates mat", "Resistance bands"],
    difficultyLevel: "intermediate",
    status: "scheduled"
  },
  {
    title: "Cardio Aerobics Blast",
    sessionType: "aerobics",
    description: "High-energy aerobics session to get your heart pumping",
    instructor: {
      name: "Emma Wilson",
      email: "emma.wilson@guc.edu.eg",
      phone: "+20 123 456 7892"
    },
    startTime: new Date(2024, 11, 17, 14, 0), // Dec 17, 2024, 2:00 PM
    endTime: new Date(2024, 11, 17, 15, 0),   // Dec 17, 2024, 3:00 PM
    location: "Gym Court 3",
    maxCapacity: 25,
    currentBookings: 0,
    price: 0,
    requirements: "Comfortable shoes and workout clothes",
    equipment: ["Step platform", "Light weights"],
    difficultyLevel: "all_levels",
    status: "scheduled"
  },
  {
    title: "Zumba Dance Party",
    sessionType: "zumba",
    description: "Fun and energetic Zumba session with Latin rhythms",
    instructor: {
      name: "Carlos Rodriguez",
      email: "carlos.rodriguez@guc.edu.eg",
      phone: "+20 123 456 7893"
    },
    startTime: new Date(2024, 11, 18, 18, 0), // Dec 18, 2024, 6:00 PM
    endTime: new Date(2024, 11, 18, 19, 0),   // Dec 18, 2024, 7:00 PM
    location: "Gym Court 1",
    maxCapacity: 30,
    currentBookings: 0,
    price: 0,
    requirements: "Dance shoes or comfortable sneakers",
    equipment: ["Speaker system", "Mirror"],
    difficultyLevel: "beginner",
    status: "scheduled"
  },
  {
    title: "Cross Circuit Training",
    sessionType: "cross_circuit",
    description: "Intense circuit training combining strength and cardio",
    instructor: {
      name: "Alex Thompson",
      email: "alex.thompson@guc.edu.eg",
      phone: "+20 123 456 7894"
    },
    startTime: new Date(2024, 11, 19, 7, 0), // Dec 19, 2024, 7:00 AM
    endTime: new Date(2024, 11, 19, 8, 0),   // Dec 19, 2024, 8:00 AM
    location: "Gym Court 2",
    maxCapacity: 12,
    currentBookings: 0,
    price: 0,
    requirements: "High fitness level recommended",
    equipment: ["Kettlebells", "Battle ropes", "Boxes"],
    difficultyLevel: "advanced",
    status: "scheduled"
  },
  {
    title: "Kickboxing Workout",
    sessionType: "kickboxing",
    description: "High-intensity kickboxing session for stress relief and fitness",
    instructor: {
      name: "Lisa Park",
      email: "lisa.park@guc.edu.eg",
      phone: "+20 123 456 7895"
    },
    startTime: new Date(2024, 11, 20, 17, 0), // Dec 20, 2024, 5:00 PM
    endTime: new Date(2024, 11, 20, 18, 0),   // Dec 20, 2024, 6:00 PM
    location: "Gym Court 3",
    maxCapacity: 18,
    currentBookings: 0,
    price: 0,
    requirements: "Hand wraps and gloves provided",
    equipment: ["Punching bags", "Hand wraps", "Gloves"],
    difficultyLevel: "intermediate",
    status: "scheduled"
  },
  // January 2025 sessions
  {
    title: "New Year Yoga Reset",
    sessionType: "yoga",
    description: "Gentle yoga session to start the new year with intention",
    instructor: {
      name: "Sarah Johnson",
      email: "sarah.johnson@guc.edu.eg",
      phone: "+20 123 456 7890"
    },
    startTime: new Date(2025, 0, 2, 9, 0), // Jan 2, 2025, 9:00 AM
    endTime: new Date(2025, 0, 2, 10, 0),  // Jan 2, 2025, 10:00 AM
    location: "Gym Court 1",
    maxCapacity: 20,
    currentBookings: 0,
    price: 0,
    requirements: "Bring your own yoga mat",
    equipment: ["Yoga mat", "Blocks", "Straps"],
    difficultyLevel: "all_levels",
    status: "scheduled"
  },
  {
    title: "Morning Pilates Core",
    sessionType: "pilates",
    description: "Focus on core strengthening and stability",
    instructor: {
      name: "Michael Chen",
      email: "michael.chen@guc.edu.eg",
      phone: "+20 123 456 7891"
    },
    startTime: new Date(2025, 0, 3, 8, 0), // Jan 3, 2025, 8:00 AM
    endTime: new Date(2025, 0, 3, 9, 0),   // Jan 3, 2025, 9:00 AM
    location: "Gym Court 2",
    maxCapacity: 15,
    currentBookings: 0,
    price: 0,
    requirements: "Pilates mat required",
    equipment: ["Pilates mat", "Magic circle"],
    difficultyLevel: "intermediate",
    status: "scheduled"
  }
];

async function seedGymSessions() {
  try {
    // Connect to MongoDB
    const uri = process.env.MONGO_URI || 'mongodb+srv://mouradayman321_db_user:Mm123456@cluster0.arzxy0s.mongodb.net/';
    await mongoose.connect(uri, { autoIndex: true });
    console.log('Connected to MongoDB');

    // Find an admin user to use as createdBy
    const adminUser = await User.findOne({ role: 'admin' });
    if (!adminUser) {
      console.error('No admin user found. Please create an admin user first.');
      process.exit(1);
    }

    console.log(`Using admin user: ${adminUser.firstName} ${adminUser.lastName}`);

    // Clear existing gym sessions
    await GymSchedule.deleteMany({});
    console.log('Cleared existing gym sessions');

    // Add createdBy to all sessions
    const sessionsWithCreator = sampleGymSessions.map(session => ({
      ...session,
      createdBy: adminUser._id
    }));

    // Insert sample gym sessions
    const createdSessions = await GymSchedule.insertMany(sessionsWithCreator);
    console.log(`Created ${createdSessions.length} gym sessions`);

    // Display created sessions
    console.log('\nCreated gym sessions:');
    createdSessions.forEach(session => {
      console.log(`- ${session.title} (${session.sessionType}) on ${session.startTime.toDateString()} at ${session.startTime.toLocaleTimeString()}`);
    });

    console.log('\nGym sessions seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding gym sessions:', error);
    process.exit(1);
  }
}

seedGymSessions();
