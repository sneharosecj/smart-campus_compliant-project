// Run with: npm run seed
// Creates the 12 default categories and one Super Admin account.
const dotenv = require('dotenv');
const connectDB = require('../config/db');
const Category = require('../models/Category');
const User = require('../models/User');

dotenv.config();

const categoryNames = [
  'Hostel Warden',
  'CSE Department Admin',
  'EEE Department Admin',
  'ECE Department Admin',
  'Mechanical Department Admin',
  'Civil Department Admin',
  'Library Admin',
  'Placement Cell',
  'IT Support',
  'General Administration',
  'Transport Admin',
  'Maintenance Admin'
];

const seed = async () => {
  await connectDB();

  for (const name of categoryNames) {
    const exists = await Category.findOne({ name });
    if (!exists) {
      await Category.create({ name });
      console.log(`Created category: ${name}`);
    }
  }

  const superAdminEmail = 'superadmin@campus.edu';
  const exists = await User.findOne({ email: superAdminEmail });
  if (!exists) {
    await User.create({
      name: 'Super Admin',
      email: superAdminEmail,
      password: 'SuperAdmin@123',
      role: 'superadmin'
    });
    console.log('Created Super Admin account:');
    console.log('  email: superadmin@campus.edu');
    console.log('  password: SuperAdmin@123');
  } else {
    console.log('Super Admin already exists');
  }

  console.log('Seeding complete.');
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
