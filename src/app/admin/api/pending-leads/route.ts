import { NextRequest, NextResponse } from 'next/server';
import { Schema, model, models } from 'mongoose';
import { connectDB } from '@/lib/mongo';

const PendingLeadSchema = new Schema({
  date: { type: String, required: true },
  salespersons: [{
    salespersonId: { type: String, required: true },
    name: { type: String, required: true },
    prospects: { type: String, default: '0' },
  }],
  totalProspects: { type: Number, default: 0 },
  submittedBy: { type: String, required: true },
  submittedAt: { type: Date, default: Date.now },
}, { timestamps: true });

const PendingLead = models.PendingLead || model('PendingLead', PendingLeadSchema);

export async function GET() {
  await connectDB();
  try {
    const pendingLeads = await PendingLead.find().sort({ date: -1, submittedAt: -1 });
    return NextResponse.json({ pendingLeads });
  } catch (error) {
    console.error('Error fetching pending leads:', error);
    return NextResponse.json({ error: 'Failed to fetch pending leads' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  await connectDB();
  try {
    const body = await req.json();
    const { date, salespersons, totalProspects, submittedBy } = body;

    // Validate required fields
    if (!date || !salespersons || !Array.isArray(salespersons) || !submittedBy) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Calculate total prospects if not provided
    const calculatedTotal = salespersons.reduce((sum: number, sp: { prospects: string }) => {
      return sum + (parseInt(sp.prospects) || 0);
    }, 0);

    const pendingLead = new PendingLead({
      date,
      salespersons,
      totalProspects: totalProspects || calculatedTotal,
      submittedBy,
      submittedAt: new Date(),
    });

    const savedPendingLead = await pendingLead.save();
    return NextResponse.json({ 
      message: 'Pending leads saved successfully',
      pendingLead: savedPendingLead 
    }, { status: 201 });
  } catch (error) {
    console.error('Error saving pending leads:', error);
    return NextResponse.json({ error: 'Failed to save pending leads' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  await connectDB();
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'Missing report ID' }, { status: 400 });
    }

    const body = await req.json();
    const { date, salespersons, totalProspects, submittedBy } = body;

    // Calculate total prospects if not provided
    const calculatedTotal = salespersons.reduce((sum: number, sp: { prospects: string }) => {
      return sum + (parseInt(sp.prospects) || 0);
    }, 0);

    const updatedPendingLead = await PendingLead.findByIdAndUpdate(
      id,
      {
        date,
        salespersons,
        totalProspects: totalProspects || calculatedTotal,
        submittedBy,
      },
      { new: true, runValidators: true }
    );

    if (!updatedPendingLead) {
      return NextResponse.json({ error: 'Pending lead not found' }, { status: 404 });
    }

    return NextResponse.json({ 
      message: 'Pending lead updated successfully',
      pendingLead: updatedPendingLead 
    });
  } catch (error) {
    console.error('Error updating pending lead:', error);
    return NextResponse.json({ error: 'Failed to update pending lead' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  await connectDB();
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'Missing report ID' }, { status: 400 });
    }

    const deletedPendingLead = await PendingLead.findByIdAndDelete(id);

    if (!deletedPendingLead) {
      return NextResponse.json({ error: 'Pending lead not found' }, { status: 404 });
    }

    return NextResponse.json({ 
      message: 'Pending lead deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting pending lead:', error);
    return NextResponse.json({ error: 'Failed to delete pending lead' }, { status: 500 });
  }
}
