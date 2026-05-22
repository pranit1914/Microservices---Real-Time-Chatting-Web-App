import mongoose from "mongoose";

const connectDB = async () => {
    const url = process.env.MONGO_URI;
    if(!url) {
        throw new Error("MONGO_URI is not defined in environment variables");
    }

    try {
        await mongoose.connect(url, {
            dbName: "Chatappmicroserviceapp",
        });
        console.log("MongoDB connected successfully");
    } catch (error) {
        console.error("MongoDB connection error:", error);
        process.exit(1); // Exit process with failure
    }
}
export default connectDB;