import { NextRequest, NextResponse } from 'next/server';
import { Schema, model, models } from 'mongoose';
import { connectDB } from '@/lib/mongo';

const DailyReportSchema = new Schema({
  date: { type: String, required: true },
  leadData: {
    metaAds: { type: String, default: '' },
    instagram: { type: String, default: '' },
    inbound: { type: String, default: '' },
    leadForm: { type: String, default: '' },
    offline: { type: String, default: '' },
    upselling: { type: String, default: '' },
    mehandi: { type: String, default: '' },
    assigned: { type: String, default: '' },
    pending: { type: String, default: '' },
    // Add this to store custom fields
    customFields: [
      {
        id: { type: String, required: true },
        name: { type: String, required: true },
        type: { type: String, enum: ['text', 'number'], required: true },
        value: { type: String, default: '' },
      },
    ],
  },
  salespersons: [{
    name: { type: String, default: '' },
    prospects: { type: String, default: '' },
  }],
  totalProspects: { type: Number, default: 0 },
  submittedBy: { type: String, required: true },
  submittedAt: { type: Date, default: Date.now },
}, { timestamps: true });

const DailyReport = models.DailyReport || model('DailyReport', DailyReportSchema);

export async function GET() {
  await connectDB();
  try {
    const reports = await DailyReport.find().sort({ date: -1, submittedAt: -1 });
    return NextResponse.json({ reports });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch reports' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  await connectDB();
  try {
    const { date, leadData, salespersons, totalProspects, submittedBy } = await req.json();
    
    if (!date || !submittedBy) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const report = await DailyReport.create({
      date,
      leadData,
      salespersons,
      totalProspects,
      submittedBy,
    });

    return NextResponse.json({ report, success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to save report' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  await connectDB();
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'Report ID is required' }, { status: 400 });
    }

    const { date, leadData, salespersons, totalProspects, submittedBy } = await req.json();
    
    if (!date || !submittedBy) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const updatedReport = await DailyReport.findByIdAndUpdate(
      id,
      {
        date,
        leadData,
        salespersons,
        totalProspects,
        submittedBy,
      },
      { new: true }
    );
    
    if (!updatedReport) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }

    return NextResponse.json({ report: updatedReport, success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to update report' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  await connectDB();
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'Report ID is required' }, { status: 400 });
    }

    const deletedReport = await DailyReport.findByIdAndDelete(id);
    
    if (!deletedReport) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Report deleted successfully' });
  } catch {
    return NextResponse.json({ error: 'Failed to delete report' }, { status: 500 });
  }
} 