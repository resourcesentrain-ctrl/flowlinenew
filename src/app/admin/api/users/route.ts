import { NextRequest, NextResponse } from 'next/server';
import { Schema, model, models } from 'mongoose';
import { connectDB } from '@/lib/mongo';

const UserSchema = new Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  permission: { type: String, default: 'user' },
  menuPermissions: { type: [String], default: [] },
}, { timestamps: true });

const User = models.User || model('User', UserSchema);

interface UserUpdate {
  email?: string;
  password?: string;
  permission?: string;
  menuPermissions?: string[];
}

export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const email = searchParams.get('email');
  if (!email) return NextResponse.json({ error: 'Missing email' }, { status: 400 });
  const user = await User.findOne({ email });
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });
  return NextResponse.json({ user });
}

export async function POST(req: NextRequest) {
  await connectDB();
  const { email, password, permission } = await req.json();
  if (!email || !password) return NextResponse.json({ error: 'Missing email or password' }, { status: 400 });
  
  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return NextResponse.json({ error: 'User already exists with this email' }, { status: 409 });
  }
  
  const user = await User.create({ email, password, permission });
  return NextResponse.json({ user });
}

export async function PATCH(req: NextRequest) {
  await connectDB();
  const { _id, email, password, permission, menuPermissions } = await req.json();
  if (!_id) return NextResponse.json({ error: 'Missing user id' }, { status: 400 });
  const update: UserUpdate = {};
  if (email) update.email = email;
  if (password) update.password = password;
  if (permission) update.permission = permission;
  if (menuPermissions) update.menuPermissions = menuPermissions;
  if (Object.keys(update).length === 0) return NextResponse.json({ error: 'Nothing to update' }, { status: 400 });
  await User.updateOne({ _id }, { $set: update });
  return NextResponse.json({ success: true });
}

export async function DELETE(req: NextRequest) {
  await connectDB();
  const { _id } = await req.json();
  if (!_id) return NextResponse.json({ error: 'Missing user id' }, { status: 400 });
  await User.deleteOne({ _id });
  return NextResponse.json({ success: true });
} 