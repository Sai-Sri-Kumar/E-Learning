import mongoose from "mongoose";
import { appendFile } from "node:fs/promises";

const MONGO_URI = Bun.env.DATABASE_URL;

async function log(message: string) {
    console.log(message);
    await appendFile("debug_error.txt", message + "\n");
}

await log("---------------------------------------------------");
await log("DEBUG SCRIPT");
await log(`Raw env DATABASE_URL: ${MONGO_URI}`);
await log("---------------------------------------------------");

if (!MONGO_URI) {
    await log("DATABASE_URL is missing!");
    process.exit(1);
}

try {
    await log("Attempting to connect with mongoose...");
    await mongoose.connect(MONGO_URI, {
        serverSelectionTimeoutMS: 5000,
        family: 4,
    });
    await log("✅ MongoDB connected successfully!");
    await mongoose.disconnect();
} catch (error: any) {
    await log("❌ MongoDB connection failed");
    await log(error.stack || error.toString());
    await log(JSON.stringify(error, null, 2));
}
