import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGO_URI as string;

if (!MONGODB_URI) {
  throw new Error('Please define the MONGO_URI environment variable');
}

let cached = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      ssl: true,
      tlsAllowInvalidCertificates: false, // optional
      serverSelectionTimeoutMS: 5000,
      family: 4, // IPv4 only
    }).then(mongoose => mongoose);
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    console.error('❌ MongoDB connection error:', err);
    throw new Error('MongoDB connection failed');
  }

  return cached.conn;
}

export default dbConnect;
