import mongoose from 'mongoose';

let memoryServer = null;

/**
 * Connect to MongoDB using MONGODB_URI, or fall back to an in-memory
 * MongoDB instance when USE_MEMORY_DB=true (useful for local demos/tests).
 */
export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  let uri = process.env.MONGODB_URI;

  if (process.env.USE_MEMORY_DB === 'true' || !uri) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    console.log('Connected to in-memory MongoDB instance');
  }

  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
