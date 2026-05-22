
import express from "express";
import dotenv from "dotenv";
import connectDB  from "./config/db.js";
import chatRoutes from "./routes/chat.js";
import cors from 'cors';
import { app, server } from "./config/socket.js";
//import { Server } from "socket.io";

dotenv.config();
connectDB();



app.use(express.json()); // Middleware to parse JSON bodies

app.use(cors());
app.use('/api/v1', chatRoutes);

const PORT = process.env.PORT || 5002;

app.get("/", (req, res) => {
  res.send("Hello World! This is the Chat Service.");
});

server.listen(PORT, () => {
  console.log(`✅ Chat Service is running on http://localhost:${PORT}`);
});
