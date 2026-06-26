import { NextRequest, NextResponse } from 'next/server';
import { Schema, model, models } from 'mongoose';
import { connectDB } from '@/lib/mongo';

const TutorListSchema = new Schema({
  name: { type: String, required: true },
  mobile: { type: String, required: true },
  email: { type: String, required: true },
  place: { type: String, required: true },
}, { timestamps: true });

const TutorList = models.TutorList || model('TutorList', TutorListSchema);

export async function GET() {
  try {
    await connectDB();
    const tutors = await TutorList.find().sort({ createdAt: -1 });
    return NextResponse.json({ tutors });
  } catch (error) {
    console.error('Error fetching tutors:', error);
    return NextResponse.json({ error: 'Failed to fetch tutors' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();
    
    const { name, mobile, email, place } = body;
    
    if (!name || !mobile || !email || !place) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    const tutor = await TutorList.create({
      name,
      mobile,
      email,
      place
    });

    return NextResponse.json({ 
      message: 'Tutor created successfully',
      tutor
    });
  } catch (error) {
    console.error('Error creating tutor:', error);
    return NextResponse.json({ error: 'Failed to create tutor' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();
    
    const { _id, name, mobile, email, place } = body;
    
    if (!_id || !name || !mobile || !email || !place) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    const tutor = await TutorList.findByIdAndUpdate(
      _id,
      { name, mobile, email, place },
      { new: true }
    );

    if (!tutor) {
      return NextResponse.json({ error: 'Tutor not found' }, { status: 404 });
    }

    return NextResponse.json({ 
      message: 'Tutor updated successfully',
      tutor 
    });
  } catch (error) {
    console.error('Error updating tutor:', error);
    return NextResponse.json({ error: 'Failed to update tutor' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'Tutor ID is required' }, { status: 400 });
    }

    const tutor = await TutorList.findByIdAndDelete(id);

    if (!tutor) {
      return NextResponse.json({ error: 'Tutor not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Tutor deleted successfully' });
  } catch (error) {
    console.error('Error deleting tutor:', error);
    return NextResponse.json({ error: 'Failed to delete tutor' }, { status: 500 });
  }
} 