import mongoose from 'mongoose';

let memoryServer = null;
let connectionPromise = null;

/**
 * Connect to MongoDB using MONGODB_URI, or fall back to an in-memory
 * MongoDB instance when USE_MEMORY_DB=true (useful for local demos/tests).
 */
export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (connectionPromise) {
    await connectionPromise;
    return;
  }

  let uri = process.env.MONGODB_URI;

  if (process.env.USE_MEMORY_DB === 'true' || !uri) {
    if (process.env.VERCEL) {
      throw new Error('MONGODB_URI environment variable is required in Vercel deployment');
    }
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    console.log('Connected to in-memory MongoDB instance');
  }

  connectionPromise = mongoose.connect(uri);
  try {
    await connectionPromise;
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
  } finally {
    connectionPromise = null;
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
