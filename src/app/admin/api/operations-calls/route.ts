import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/mongo';
import { ObjectId } from 'mongodb';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const db = await getDb();
  if (!db) throw new Error('Database connection failed');
  const collection = db.collection('operations_calls');
  const result = await collection.insertOne(body);
  return NextResponse.json({ insertedId: result.insertedId });
}

export async function GET() {
  const db = await getDb();
  if (!db) throw new Error('Database connection failed');
  const collection = db.collection('operations_calls');
  const logs = await collection.find({}).sort({ _id: -1 }).toArray();
  // Map _id to id for frontend compatibility
  type MongoLog = { _id: unknown; [key: string]: unknown };
  const mappedLogs = (logs as MongoLog[]).map(({ _id, ...rest }) => ({ id: String(_id), ...rest }));
  return NextResponse.json({ logs: mappedLogs });
}

export async function DELETE(req: NextRequest) {
  const db = await getDb();
  if (!db) throw new Error('Database connection failed');
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  const collection = db.collection('operations_calls');
  await collection.deleteOne({ _id: new ObjectId(id) });
  return NextResponse.json({ success: true });
}


