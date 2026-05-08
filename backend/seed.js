const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/vop');
    console.log('Connected to MongoDB');

    // Clear existing users to prevent duplicates during seed
    await User.deleteMany({});
    console.log('Cleared existing users');

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    const users = [
      {
        name: 'Admin User',
        email: 'admin@vop.com',
        password: hashedPassword,
        role: 'Admin'
      },
      {
        name: 'John Citizen',
        email: 'citizen@vop.com',
        password: hashedPassword,
      {
        name: 'Transportation & Roads Dept',
        email: 'transportation@vop.com',
        password: hashedPassword,
        role: 'Department',
        departmentName: 'Transportation & Roads'
      },
      {
        name: 'Water Supply Dept',
        email: 'water@vop.com',
        password: hashedPassword,
        role: 'Department',
        departmentName: 'Water Supply'
      },
      {
        name: 'Power & Electricity Dept',
        email: 'power@vop.com',
        password: hashedPassword,
        role: 'Department',
        departmentName: 'Power & Electricity'
      },
      {
        name: 'Waste & Sanitation Dept',
        email: 'sanitation@vop.com',
        password: hashedPassword,
        role: 'Department',
        departmentName: 'Waste & Sanitation'
      },
      {
        name: 'Public Safety Dept',
        email: 'safety@vop.com',
        password: hashedPassword,
        role: 'Department',
        departmentName: 'Public Safety'
      },
      {
        name: 'Health Services Dept',
        email: 'health@vop.com',
        password: hashedPassword,
        role: 'Department',
        departmentName: 'Health Services'
      },
      {
        name: 'Parks & Recreation Dept',
        email: 'parks@vop.com',
        password: hashedPassword,
        role: 'Department',
        departmentName: 'Parks & Recreation'
      },
      {
        name: 'Education Dept',
        email: 'education@vop.com',
        password: hashedPassword,
        role: 'Department',
        departmentName: 'Education'
      }
    ];

    await User.insertMany(users);
    console.log('Database seeded successfully with all comprehensive department users!');
    console.log('Admin: admin@vop.com');
    console.log('Citizen: citizen@vop.com');
    console.log('Departments created for: Transportation, Water, Power, Waste, Safety, Health, Parks, Education.');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
