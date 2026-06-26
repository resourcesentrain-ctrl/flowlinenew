import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/mongo';
import { ObjectId } from 'mongodb';

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const db = await getDb();
  if (!db) throw new Error('Database connection failed');
  const { id } = await params;
  const collection = db.collection('operations_calls');
  await collection.deleteOne({ _id: new ObjectId(id) });
  return NextResponse.json({ success: true });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const db = await getDb();
  if (!db) throw new Error('Database connection failed');
  const { id } = await params;
  const data = await req.json();
  const collection = db.collection('operations_calls');
  await collection.updateOne({ _id: new ObjectId(id) }, { $set: data });
  return NextResponse.json({ success: true });
} 