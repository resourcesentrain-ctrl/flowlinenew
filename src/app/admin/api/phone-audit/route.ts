import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongo';

export async function GET() {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error('Database connection failed');
    }

    const studentsCollection = db.collection('students');

    // Total count
    const total = await studentsCollection.countDocuments();

    // Count with E164
    const withE164 = await studentsCollection.countDocuments({
      phoneE164: { $ne: null, $exists: true }
    });

    // Count missing E164
    const missingE164 = await studentsCollection.countDocuments({
      $or: [
        { phoneE164: null },
        { phoneE164: { $exists: false } }
      ]
    });

    // Find duplicates by E164 using aggregation
    const duplicatesByE164 = await studentsCollection.aggregate([
      {
        $match: {
          phoneE164: { $ne: null, $exists: true }
        }
      },
      {
        $group: {
          _id: '$phoneE164',
          count: { $sum: 1 },
          students: { $push: { _id: '$_id', fullName: '$fullName', createdAt: '$createdAt' } }
        }
      },
      {
        $match: {
          count: { $gt: 1 }
        }
      },
      {
        $project: {
          e164: '$_id',
          count: 1,
          students: 1,
          _id: 0
        }
      },
      {
        $sort: { count: -1 }
      }
    ]).toArray();

    // Count merged/duplicate records
    const mergedCount = await studentsCollection.countDocuments({
      mergedInto: { $exists: true, $ne: null }
    });

    // Count records with duplicates array
    const hasDuplicates = await studentsCollection.countDocuments({
      duplicates: { $exists: true, $ne: [] }
    });

    // Sample of records without E164
    const sampleMissing = await studentsCollection.find(
      {
        $or: [
          { phoneE164: null },
          { phoneE164: { $exists: false } }
        ]
      },
      {
        projection: { _id: 1, fullName: 1, phone: 1, phoneRaw: 1 }
      }
    ).limit(10).toArray();

    return NextResponse.json({
      success: true,
      summary: {
        total,
        withE164,
        missingE164,
        duplicateGroups: duplicatesByE164.length,
        totalDuplicateRecords: duplicatesByE164.reduce((sum, d) => sum + d.count, 0),
        mergedRecords: mergedCount,
        primaryRecordsWithDuplicates: hasDuplicates,
      },
      duplicatesByE164,
      sampleMissing,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error in phone audit:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to audit phone numbers',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

