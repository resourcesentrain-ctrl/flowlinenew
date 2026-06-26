import mongoose from "mongoose";
import type { Mongoose, Connection } from 'mongoose';

declare global {
  var mongoose: {
    conn: Mongoose | null;
    promise: Promise<Mongoose> | null;
  } | undefined;
}

if (!global.mongoose) {
  global.mongoose = {
    conn: null,
    promise: null,
  };
}

export async function connectDB(): Promise<Mongoose> {
  if (global.mongoose?.conn) {
    console.log("MongoDB connection already established");
    return global.mongoose.conn;
  }

  const MONGODB_URI = process.env.MONGODB_URI;
  console.log("MONGODB_URI exists:", !!MONGODB_URI);
  console.log("MONGODB_URI length:", MONGODB_URI?.length);
  
  if (!MONGODB_URI) {
    throw new Error("Please define the MONGODB_URI environment variable");
  }

  console.log("Attempting to connect to MongoDB...");
  const promise = mongoose.connect(MONGODB_URI, {
    autoIndex: true,
  });

  if (global.mongoose) {
    global.mongoose.conn = await promise;
    global.mongoose.promise = promise;
  }
  
  console.log("Connected to MongoDB successfully");
  return global.mongoose?.conn as Mongoose;
}

export async function getDb(): Promise<Connection["db"]> {
  const conn = await connectDB();
  return conn.connection.db;
}