import mongoose from "mongoose";
const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/mercury_ref";
type Cached = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
const globalForMongoose = globalThis as typeof globalThis & { mongooseCache?: Cached };
const cached = globalForMongoose.mongooseCache || { conn: null, promise: null };
if (!globalForMongoose.mongooseCache) globalForMongoose.mongooseCache = cached;
export async function connectDB() {
  if (cached.conn) return cached.conn;
  if (!cached.promise) cached.promise = mongoose.connect(uri, { serverSelectionTimeoutMS: 4000, maxPoolSize: 8 });
  try { cached.conn = await cached.promise; return cached.conn; }
  catch (error) { cached.promise = null; throw error; }
}
