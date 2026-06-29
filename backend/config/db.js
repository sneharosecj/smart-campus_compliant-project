const mongoose = require('mongoose');

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.error('FATAL: MONGO_URI is not set. Did you create a .env file in the backend folder?');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('FATAL: Could not connect to MongoDB.');
    console.error(`Reason: ${error.message}`);
    console.error('Checklist:');
    console.error('  1. Is MongoDB running locally? (try: mongod)');
    console.error('  2. Is MONGO_URI in backend/.env correct?');
    console.error('  3. If using MongoDB Atlas, is your IP address whitelisted?');
    process.exit(1);
  }
};

module.exports = connectDB;
