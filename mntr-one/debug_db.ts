import mongoose from "mongoose";

const MONGO_URI = Bun.env.DATABASE_URL;

console.log("---------------------------------------------------");
console.log("DEBUG SCRIPT");
console.log("Raw env DATABASE_URL:", MONGO_URI);
console.log("Type of MONGO_URI:", typeof MONGO_URI);
console.log("Length of MONGO_URI:", MONGO_URI?.length);
console.log("---------------------------------------------------");

if (!MONGO_URI) {
    console.error("DATABASE_URL is missing!");
    process.exit(1);
}

try {
    console.log("Attempting to connect with mongoose...");
    await mongoose.connect(MONGO_URI, {
        serverSelectionTimeoutMS: 5000,
    });
    console.log("✅ MongoDB connected successfully!");
    await mongoose.disconnect();
} catch (error) {
    console.error("❌ MongoDB connection failed");
    console.error(error);
}
