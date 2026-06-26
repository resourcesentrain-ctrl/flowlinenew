// app/api/tutor/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { Schema, model, models } from 'mongoose';
import { connectDB } from '@/lib/mongo';

const TutorSchema = new Schema({
  tutorId: { type: String, required: true },
  tutorName: { type: String, required: true },
  contact: { type: String, default: '' },
  classDate: { type: Date, required: true },
  batchId: { type: String, required: true },
  meetLink: { type: String, default: '' },
  recordingLink: { type: String, default: '' },
  screenshot: { type: String, default: '' },
  status: { type: String, enum: ['Scheduled', 'Completed', 'Postponed'], default: 'Scheduled' },
  reason: { type: String, default: '' },
}, { timestamps: true });

// Use a unique model name to avoid conflicts with existing models
const TutorAssignment = models.TutorAssignment || model('TutorAssignment', TutorSchema);

export async function GET() {
  await connectDB();
  const assignments = await TutorAssignment.find().sort({ createdAt: -1 });
  return NextResponse.json({ assignments });
}

export async function POST(req: NextRequest) {
  await connectDB();
  const data = await req.json();
  
  // Ensure required fields are present
  if (!data.tutorId || !data.tutorName || !data.classDate || !data.batchId) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }
  
  const assignment = await TutorAssignment.create(data);
  return NextResponse.json({ assignment });
}

export async function PUT(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  
  if (!id) {
    return NextResponse.json({ error: 'Missing id parameter' }, { status: 400 });
  }
  
  const data = await req.json();
  
  // Ensure required fields are present
  if (!data.tutorId || !data.tutorName || !data.classDate || !data.batchId) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }
  
  const assignment = await TutorAssignment.findByIdAndUpdate(id, data, { new: true });
  if (!assignment) {
    return NextResponse.json({ error: 'Assignment not found' }, { status: 404 });
  }
  
  return NextResponse.json({ assignment });
}

export async function DELETE(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  
  if (!id) {
    return NextResponse.json({ error: 'Missing id parameter' }, { status: 400 });
  }
  
  const assignment = await TutorAssignment.findByIdAndDelete(id);
  if (!assignment) {
    return NextResponse.json({ error: 'Assignment not found' }, { status: 404 });
  }
  
  return NextResponse.json({ message: 'Assignment deleted successfully' });
}
