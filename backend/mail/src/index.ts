import express from 'express';
import dotenv from 'dotenv';
import { startSendOtpConsumer } from './consumer.js';

dotenv.config();
startSendOtpConsumer();

const app = express();

// Middleware
app.use(express.json());

// Routes
app.get('/', (req, res) => {
  res.send('✅ Mail Service is running');
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`✅ Mail Service is running on http://localhost:${PORT}`);
});

// Start RabbitMQ consumer
// startSendOtpConsumer().catch((error) => {
//   console.error('❌ Failed to start OTP consumer:', error);
//   process.exit(1);
// });