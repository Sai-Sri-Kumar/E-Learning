import mongoose from "mongoose";
console.log(Bun.env.DATABASE_URL);
const MONGO_URI =
  Bun.env.DATABASE_URL || "mongodb://127.0.0.1:27017/mntr";

export async function connectDB() {
  try {
    await mongoose.connect(MONGO_URI);

    console.log("✅ MongoDB connected");
    // console.log("📦 Connected DB name:", mongoose.connection.name);
    // console.log("📁 Connected collections:", await mongoose.connection.db
    //   .listCollections()
    //   .toArray()
    //   .then(cols => cols.map(c => c.name)));

  } catch (error) {
    console.error("❌ MongoDB connection failed", error);
    process.exit(1);
  }
}
