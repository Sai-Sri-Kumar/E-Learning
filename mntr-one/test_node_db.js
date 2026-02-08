const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// naive env parser
const envPath = path.join(__dirname, '.env');
const envContent = fs.readFileSync(envPath, 'utf-8');
const envLines = envContent.split('\n');
let MONGO_URI = '';
for (const line of envLines) {
    if (line.startsWith('DATABASE_URL=')) {
        MONGO_URI = line.split('=')[1].trim();
        break;
    }
}

console.log("---------------------------------------------------");
console.log("NODE DEBUG SCRIPT");
console.log("URI:", MONGO_URI);
console.log("---------------------------------------------------");

if (!MONGO_URI) {
    console.error("DATABASE_URL not found in .env");
    process.exit(1);
}

async function test() {
    try {
        console.log("Connecting...");
        await mongoose.connect(MONGO_URI);
        console.log("✅ MongoDB connected successfully!");
        await mongoose.disconnect();
    } catch (error) {
        console.error("❌ MongoDB connection failed");
        console.error(error);
    }
}

test();
