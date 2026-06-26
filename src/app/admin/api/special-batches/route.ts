import { NextRequest, NextResponse } from 'next/server';
import { Schema, model, models, Types } from 'mongoose';
import { connectDB } from '@/lib/mongo';

const SpecialBatchSchema = new Schema({
  batchName: { type: String, default: '' },
  classDate: { type: Date },
  students: [{ type: Schema.Types.ObjectId, ref: 'Student', default: [] }],
  tutorId: { type: Schema.Types.ObjectId, ref: 'TutorAssignment' },
  kitDispatched: { type: Boolean, default: false },
  notes: { type: String, default: '' },
}, { timestamps: true });

const SpecialBatch = models.SpecialBatch || model('SpecialBatch', SpecialBatchSchema);

// Define a typed payload for safety
type SpecialBatchPayload = {
  batchName?: string;
  classDate?: Date;
  students?: Types.ObjectId[];
  tutorId?: Types.ObjectId;
  kitDispatched?: boolean;
  notes?: string;
};

export async function GET() {
  await connectDB();
  const batches = await SpecialBatch.find().sort({ createdAt: -1 });
  return NextResponse.json({ batches });
}

export async function POST(req: NextRequest) {
  await connectDB();
  const data = await req.json();

  try {
    const payload: SpecialBatchPayload = {};
    if (typeof data.batchName === 'string') payload.batchName = data.batchName;
    if (data.classDate) payload.classDate = new Date(data.classDate);
    if (Array.isArray(data.students)) payload.students = data.students.map((id: string) => new Types.ObjectId(String(id)));
    if (data.tutorId) payload.tutorId = new Types.ObjectId(String(data.tutorId));
    if (typeof data.kitDispatched === 'boolean') payload.kitDispatched = data.kitDispatched;
    if (typeof data.notes === 'string') payload.notes = data.notes;

    const batch = await SpecialBatch.create(payload);
    return NextResponse.json({ batch });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to create special batch', details: String(err) }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  try {
    const data = await req.json();
    const updates: SpecialBatchPayload = {};

    if (typeof data.batchName === 'string') updates.batchName = data.batchName;
    if (data.classDate) updates.classDate = new Date(data.classDate);
    if (Array.isArray(data.students)) updates.students = data.students.map((sid: string) => new Types.ObjectId(String(sid)));
    if (data.tutorId) updates.tutorId = new Types.ObjectId(String(data.tutorId));
    if (typeof data.kitDispatched === 'boolean') updates.kitDispatched = data.kitDispatched;
    if (typeof data.notes === 'string') updates.notes = data.notes;

    const batch = await SpecialBatch.findByIdAndUpdate(id, updates, { new: true });
    if (!batch) return NextResponse.json({ error: 'Batch not found' }, { status: 404 });

    return NextResponse.json({ batch });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to update special batch', details: String(err) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  try {
    await SpecialBatch.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to delete special batch', details: String(err) }, { status: 500 });
  }
} 