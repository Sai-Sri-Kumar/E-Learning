const mongoose = require('mongoose');

const MONGO_URI = "mongodb+srv://sai:sai@cluster0.40ghmo4.mongodb.net/mntr?appName=Cluster0";

console.log("---------------------------------------------------");
console.log("NODE CommonJS DEBUG SCRIPT");
console.log("URI:", MONGO_URI);
console.log("---------------------------------------------------");

async function test() {
    try {
        console.log("Connecting with Node.js...");
        await mongoose.connect(MONGO_URI, {
            serverSelectionTimeoutMS: 5000,
        });
        console.log("✅ MongoDB connected successfully!");
        await mongoose.disconnect();
    } catch (error) {
        console.error("❌ MongoDB connection failed");
        console.error(error);
    }
}

test();
