import { connectDB } from '@/lib/mongo';
import { models } from 'mongoose';
import { NextRequest, NextResponse } from 'next/server';

const Student = models.students 

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const mobile = searchParams.get('mobile');

    // Make the request to the external API from the server
    const apiUrl = mobile 
      ? `https://exam.proskilledu.com/api/dashboard?mobile=${mobile}`
      : 'https://exam.proskilledu.com/api/dashboard';
      
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to fetch exam status' },
        { status: response.status }
      );
    }

    const data = await response.json();
    
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error in exam status API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  const data = await req.json();

  // Ensure enrollmentDate is properly formatted
  if (data.enrollmentDate) {
    data.enrollmentDate = new Date(data.enrollmentDate).toISOString().split('T')[0];
  }

  console.log('PATCH student data:', data); // Debug log
  const student = await Student.findByIdAndUpdate(id, data, { new: true });
  return NextResponse.json({ student });
}

