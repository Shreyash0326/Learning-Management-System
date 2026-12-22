import mongoose from 'mongoose';
import { createApp } from './app.js';
import { config } from './config/env.js';

try {
  await mongoose.connect(config.mongoUri);
  const app = createApp();
  app.listen(config.port, () => console.log(`LMS API listening on port ${config.port}`));
} catch (error) {
  console.error('Failed to start LMS API:', error.message);
  process.exit(1);
}
