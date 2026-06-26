import { NextRequest, NextResponse } from 'next/server';
import { Schema, models, model } from 'mongoose';
import { connectDB } from '@/lib/mongo';

const KitSchema = new Schema({
  batchId: { type: Schema.Types.ObjectId, ref: 'Batch' },
  studentId: { type: Schema.Types.ObjectId, ref: 'Student' },
  kitType: { type: String, enum: ['Resin', 'Mehandi', 'Others'], required: true },
  courierPartner: { type: String },
  trackingId: { type: String },
  dispatchDate: { type: Date },
  deliveryStatus: { type: String, enum: ['Pending', 'Shipped', 'Delivered'], default: 'Pending' },
}, { timestamps: true });

const Kit = models.Kit || model('Kit', KitSchema);

export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const batchId = searchParams.get('batchId');
  const studentId = searchParams.get('studentId');
  const filter: Record<string, unknown> = {};
  if (batchId) filter.batchId = batchId;
  if (studentId) filter.studentId = studentId;
  const kits = await Kit.find(filter);
  return NextResponse.json({ kits });
}

export async function POST(req: NextRequest) {
  await connectDB();
  const data = await req.json();
  const kit = await Kit.create(data);
  return NextResponse.json({ kit });
}

export async function PATCH(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  const data = await req.json();
  const kit = await Kit.findByIdAndUpdate(id, data, { new: true });
  return NextResponse.json({ kit });
}

export async function DELETE(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  await Kit.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
} 