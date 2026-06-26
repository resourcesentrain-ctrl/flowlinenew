import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongo';
import { model, models, Schema } from 'mongoose';

const Batch = models.Batch || model('Batch', new Schema({}, { strict: false }));
const Student = models.Student || model('Student', new Schema({}, { strict: false }));
const Kit = models.Kit || model('Kit', new Schema({}, { strict: false }));

export async function GET() {
  await connectDB();
  const batches = await Batch.countDocuments();
  const students = await Student.countDocuments();
  const kitsPending = await Kit.countDocuments({ deliveryStatus: 'Pending' });

  // Complaints are fetched from external API
  let complaintsOpen = 0;
  try {
    const res = await fetch('https://complaints.proskilledu.com/api/complaints');
    const data = await res.json();
    complaintsOpen = Array.isArray(data)
      ? data.filter((c: { status?: string }) => c.status === 'Open').length
      : 0;
  } catch {
    complaintsOpen = 0;
  }

  return NextResponse.json({ batches, students, kitsPending, complaintsOpen });
} 