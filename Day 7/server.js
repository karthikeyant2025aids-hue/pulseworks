import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import userRoutes from './routes/userRoutes.js';
import logger from './logger.js';

dotenv.config();

const mongoUrl = process.env.MONGODB_URL;
const port = Number(process.env.PORT || 5000);
const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());


app.use(logger);

app.use('/api/users', userRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

async function startServer() {
  if (!mongoUrl) {
    throw new Error('MONGODB_URL is not set in the environment');
  }
  if (mongoUrl.includes('<') || mongoUrl.includes('>')) {
    throw new Error('Replace the MongoDB URL placeholders with your actual connection details');
  }

  await mongoose.connect(mongoUrl);
  console.log('MongoDB connected');

  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
}



startServer().catch((error) => {
  console.error('Failed to start server:', error.message);
  process.exit(1);
});
