import { NextRequest, NextResponse } from 'next/server';
import { Schema, models, model } from 'mongoose';
import { connectDB } from '@/lib/mongo';

const BatchSchema = new Schema({
  course: { type: String, required: true },
  classDate: { type: Date, required: true },
  platform: { type: String, required: true },
  groupLink: { type: String },
  groupCreatedAt: { type: Date },
  meetFirstSharedAt: { type: Date },
  meetResharedAt: { type: Date },
  meetShareStatus: { type: String, enum: ['pending', 'first_shared', 'reshared'], default: 'pending' },
  name: { type: String, required: true },
  isArchived: { type: Boolean, default: false },
}, { timestamps: true });


const Batch = models.Batch || model('Batch', BatchSchema);


export async function GET() {
  try {
    console.log('GET request received');
    await connectDB();
    console.log('Database connected for GET');
    
    // Update existing batches to have isArchived field if they don't have it
    const batchesWithoutArchive = await Batch.find({ isArchived: { $exists: false } });
    if (batchesWithoutArchive.length > 0) {
      console.log(`Updating ${batchesWithoutArchive.length} batches to add isArchived field`);
      await Batch.updateMany(
        { isArchived: { $exists: false } },
        { $set: { isArchived: false } }
      );
    }
    
    const batches = await Batch.find().sort({ createdAt: -1 });
    console.log('Found batches:', batches.length);
    
    return NextResponse.json({ batches });
  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch batches', details: String(error) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    console.log('POST request received');
    await connectDB();
    console.log('Database connected for POST');
    
    const data = await req.json();
    console.log('Creating batch with data:', data);
    
    // Convert classDate from string format (dd/mm/yyyy) to Date object
    if (data.classDate && typeof data.classDate === 'string') {
      const [day, month, year] = data.classDate.split('/');
      data.classDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      console.log('Converted classDate to:', data.classDate);
    }
    
    // Convert empty strings to null for optional date fields
    if (data.groupCreatedAt === '') data.groupCreatedAt = null;
    if (data.meetFirstSharedAt === '') data.meetFirstSharedAt = null;
    if (data.meetResharedAt === '') data.meetResharedAt = null;
    
    const batch = await Batch.create(data);
    console.log('Created batch:', batch);
    
    return NextResponse.json({ batch });
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json({ error: 'Failed to create batch', details: String(error) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  await Batch.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}

export async function PATCH(req: NextRequest) {
  try {
    console.log('PATCH request received');
    await connectDB();
    console.log('Database connected');
    
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    console.log('Batch ID:', id);
    
    if (!id) {
      console.log('Missing ID error');
      return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    }
    
    const data = await req.json();
    console.log('PATCH request data:', { id, data });
    
    // Convert classDate from string format (dd/mm/yyyy) to Date object if it's a string
    if (data.classDate && typeof data.classDate === 'string') {
      const [day, month, year] = data.classDate.split('/');
      data.classDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      console.log('Converted classDate to:', data.classDate);
    }
    
    // Convert empty strings to null for optional date fields
    if (data.groupCreatedAt === '') data.groupCreatedAt = null;
    if (data.meetFirstSharedAt === '') data.meetFirstSharedAt = null;
    if (data.meetResharedAt === '') data.meetResharedAt = null;
    
    // Test if the batch exists first
    const existingBatch = await Batch.findById(id);
    console.log('Existing batch:', existingBatch);
    
    if (!existingBatch) {
      console.log('Batch not found');
      return NextResponse.json({ error: 'Batch not found' }, { status: 404 });
    }
    
    const batch = await Batch.findByIdAndUpdate(id, data, { new: true });
    console.log('Updated batch:', batch);
    
    return NextResponse.json({ batch });
  } catch (error) {
    console.error('PATCH error:', error);
    return NextResponse.json({ error: 'Failed to update batch', details: String(error) }, { status: 500 });
  }
} 