const dotenv = require('dotenv');
const connectDB = require('./config/db');
const app = require('./expressApp');

// Load environment variables
dotenv.config();

const MONGODB_URL = process.env.MONGODB_CONNECTION_URL;
const PORT = process.env.PORT || 3001;

if (!MONGODB_URL) {
  console.error('Error: MONGODB_CONNECTION_URL is not defined in the .env file.');
  process.exit(1);
}

connectDB(MONGODB_URL).then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}).catch((error) => {
  console.error('Failed to connect to MongoDB:', error);
  process.exit(1);
});