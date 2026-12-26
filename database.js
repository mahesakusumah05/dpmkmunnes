const mongoose = require("mongoose");

const databaseName = process.env.MONGODB_DB || "dpm_km_unnes";
let connectionPromise;

async function connectToDatabase() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI belum diatur. Isi environment variable sebelum menjalankan server.");
  }
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (connectionPromise) return connectionPromise;

  const pendingConnection = mongoose
    .connect(process.env.MONGODB_URI, {
      dbName: databaseName,
      serverSelectionTimeoutMS: 10000,
    })
    .then(async () => {
      await mongoose.connection.collection("users").createIndex({ username: 1 }, { unique: true });
      await mongoose.connection
        .collection("admin_sessions")
        .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
      console.info(`Connected to MongoDB database "${databaseName}".`);
      return mongoose.connection;
    });

  connectionPromise = pendingConnection;
  try {
    return await pendingConnection;
  } finally {
    if (connectionPromise === pendingConnection) connectionPromise = undefined;
  }
}

module.exports = { connectToDatabase };
