import dotenv from 'dotenv';
import express from 'express';

// Load environment variables
dotenv.config();

const MONGODB_URL = process.env.MONGODB_CONNECTION_URL;
const PORT = process.env.PORT || 3001;

if (!MONGODB_URL) {
  console.error('Error: MONGODB_CONNECTION_URL is not defined in the .env file.');
  process.exit(1);
}

console.log('Starting server...');
console.log('MONGODB_URL:', MONGODB_URL);

const app = express();

app.get('/health', (req, res) => {
  res.send('OK');
});

try {
  console.log('Attempting to start the server...');
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
} catch (error) {
  console.error('Error starting the server:', error);
  process.exit(1);
}