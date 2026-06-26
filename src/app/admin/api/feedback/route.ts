import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongo';

export async function GET() {
  const db = await getDb();
  if (!db) throw new Error('Database connection failed');
  const collection = db.collection('feedback');
  const feedbacks = await collection.find({}).sort({ createdAt: -1 }).limit(50).toArray();
  return NextResponse.json({ feedbacks });
}

export async function POST(req: Request) {
  const db = await getDb();
  if (!db) throw new Error('Database connection failed');
  const collection = db.collection('feedback');
  const data = await req.json();
  await collection.insertOne({ ...data, createdAt: new Date() });
  return NextResponse.json({ success: true });
}