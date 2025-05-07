import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const MONGODB_URL = process.env.MONGODB_CONNECTION_URL;

if (!MONGODB_URL) {
  console.error('MONGODB_CONNECTION_URL is not defined in the .env file.');
  process.exit(1);
}

console.log('Testing MongoDB connection...');
mongoose
  .connect(MONGODB_URL)
  .then(() => {
    console.log('MongoDB connected successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  });