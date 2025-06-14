import dotenv from 'dotenv';
import path from 'path';
import connectDB from './config/db.js';
import app from './expressApp.js';

// Try to load .env from backend directory first, then from parent (root) directory
// This handles both local development (backend/.env) and presubmission script (root/.env)
dotenv.config({ path: '.env' });
dotenv.config({ path: '../.env' });

const MONGODB_URL = process.env.MONGODB_CONNECTION_URL;
const PORT = process.env.PORT || 3001;

if (!MONGODB_URL) {
  console.error('Error: MONGODB_CONNECTION_URL is not defined in the .env file.');
  process.exit(1);
}

connectDB(MONGODB_URL)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`✅ Server is running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('❌ Failed to connect to MongoDB:', error);
    process.exit(1);
  });