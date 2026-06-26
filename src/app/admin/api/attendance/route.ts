import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/mongo';
import { getPublicUrl } from '@/lib/s3';
import { ObjectId } from 'mongodb';

export async function GET() {
  try {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');
    const collection = db.collection('attendance');
    const records = await collection.find({}).sort({ createdAt: -1 }).toArray();
    
    // Generate URLs for S3 images using our own API endpoint
    const recordsWithUrls = records.map((record) => {
      if (record.s3Key && record.screenshotPath.startsWith('http')) {
        return {
          ...record,
          screenshotPath: `/admin/api/attendance/image/${encodeURIComponent(record.s3Key)}`
        };
      }
      return record;
    });
    
    return NextResponse.json({ records: recordsWithUrls });
      } catch {
      console.error('Error fetching attendance records');
          return NextResponse.json({ 
        error: 'Failed to fetch attendance records'
      }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { s3Key, notes } = await req.json();

    if (!s3Key) {
      return NextResponse.json({ error: 'S3 key is required.' }, { status: 400 });
    }

    // Generate public URL from S3 key
    const publicUrl = getPublicUrl(s3Key);

    // Save record to DB
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');
    const collection = db.collection('attendance');
    const result = await collection.insertOne({
      screenshotPath: publicUrl,
      s3Key: s3Key,
      notes: notes || '',
      createdAt: new Date(),
    });

    return NextResponse.json({ 
      success: true, 
      id: result.insertedId,
      s3Key: s3Key,
      publicUrl: publicUrl
    });
  } catch {
    console.error('Attendance upload error');
    return NextResponse.json({ 
      error: 'Failed to save attendance record'
    }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { id } = await req.json();

    if (!id) {
      return NextResponse.json({ error: 'Record ID is required.' }, { status: 400 });
    }

    // Convert string ID to ObjectId
    let objectId;
    try {
      objectId = new ObjectId(id);
    } catch {
      return NextResponse.json({ error: 'Invalid record ID format.' }, { status: 400 });
    }

    // Delete from database only
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');
    const collection = db.collection('attendance');
    const result = await collection.deleteOne({ _id: objectId });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: 'Record not found.' }, { status: 404 });
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Attendance record deleted successfully from database'
    });
  } catch {
    console.error('Attendance deletion error');
    return NextResponse.json({ 
      error: 'Failed to delete attendance record'
    }, { status: 500 });
  }
}