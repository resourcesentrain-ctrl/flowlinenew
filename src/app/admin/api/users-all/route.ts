import {  NextResponse } from 'next/server';
import { Schema, model, models } from 'mongoose';
import { connectDB } from '@/lib/mongo';

const UserSchema = new Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  permission: { type: String, default: 'user' },
  menuPermissions: { type: [String], default: [] },
}, { timestamps: true });

const User = models.User || model('User', UserSchema);

export async function GET() {
  await connectDB();
  const users = await User.find({}).sort({ createdAt: -1 });
  return NextResponse.json({ users });
} 