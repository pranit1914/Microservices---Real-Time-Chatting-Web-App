import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { createClient } from "redis";
import userRoutes from "./routes/user.js";
import { connectRabbitMQ } from "./config/rabbitmq.js";
import cors from "cors";

dotenv.config();


// MongoDB Connection Function
const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      throw new Error("MONGO_URI is not defined in .env file");
    }
    const conn = await mongoose.connect(mongoUri);
    console.log("✅ MongoDB Connected Successfully!");
    return conn;
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error);
    console.error("❌ MongoDB Connection Failed:", errMsg);
    process.exit(1);
  }
};


connectRabbitMQ();



// redis connection
export const redisClient = createClient({
  url: process.env.REDIS_URL,
});

redisClient.connect()
  .then(() => console.log("✅ Redis is  Connected Successfully!"))
  .catch((error) => {
    console.error("❌ Redis Connection Failed:", error);
    process.exit(1);
  });



const app = express();

// Middleware (must come BEFORE routes)
app.use(express.json());
app.use(cors()); // Enable CORS for all routes (you can configure this further for production)

// Routes --> this is my dummyyy api for testingg
app.get("/", (req, res) => {
  res.send("Hello World! my darling i love u so much  ❤️❤️❤️");
});


//main api routes
app.use('/api/v1', userRoutes);

const PORT = process.env.PORT || 5000;

// Start Server with DB Connection
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`✅ Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error);
    console.error("❌ Server startup failed:", errMsg);
    process.exit(1);
  }
};

startServer();