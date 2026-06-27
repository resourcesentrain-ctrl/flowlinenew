import { NextRequest, NextResponse } from 'next/server';
import { Schema, models, model, Types } from 'mongoose';
import { connectDB } from '@/lib/mongo';
import { normalizeForStorage } from '@/lib/phone';


const StudentSchema = new Schema({
  fullName: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true },
  course: { type: String, required: true },
  examPass: { type: String, default: 'not_attended' },
  preferredBatchDate: { type: String },
  enrollmentDate: { type: String },
  assignedSalesperson: { type: String },
  tag: { type: String, enum: ['New Student', 'Missed Previous Batch', 'Transferred'], default: 'New Student' },
  batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
  status:{type:Boolean},
  hasJoinedGroup: { type: Boolean, default: false },
  joinedGroupAt: { type: String },
  // Phone normalization fields
  phoneRaw: { type: String },
  phoneE164: { type: String, sparse: true },
  phoneCountry: { type: String },
  phoneNational: { type: String },
  phoneDigits: { type: String },
  // Duplicate management
  duplicates: [{ type: Schema.Types.ObjectId, ref: 'Student' }],
  mergedInto: { type: Schema.Types.ObjectId, ref: 'Student' },
  isDuplicate: { type: Boolean, default: false },
}, { timestamps: true });

const Student = models.Student || model('Student', StudentSchema);

export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams, pathname } = new URL(req.url);
  const batchId = searchParams.get('batchId');

  const query: Record<string, unknown> = {};
  if (batchId) {
    try {
      query.batchId = new Types.ObjectId(batchId);
    } catch {
      // Invalid ObjectId; return empty list
      return NextResponse.json({ students: [] });
    }
  }

  if (pathname.endsWith('/export')) {
    // CSV export
    const students = await Student.find(query).sort({ createdAt: -1 });
    const csv = [
      'Full Name,Phone,Email,Course,Preferred Batch Date,Enrollment Date,Assigned Salesperson,Tag,BatchId',
      ...students.map(s => [s.fullName, s.phone, s.email, s.course, s.preferredBatchDate, s.enrollmentDate, s.assignedSalesperson, s.tag, s.batchId].join(','))
    ].join('\n');
    return new NextResponse(csv, { headers: { 'Content-Type': 'text/csv' } });
  }

  const students = await Student.find(query).sort({ createdAt: -1 });
  const studentsWithDefault = students.map(s => ({
    ...s.toObject(),
    hasJoinedGroup: typeof s.hasJoinedGroup === 'boolean' ? s.hasJoinedGroup : false,
  }));
  return NextResponse.json({ students: studentsWithDefault });
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const data = await req.json();
    
    // Normalize phone number
    if (data.phone) {
      const phoneNormalized = normalizeForStorage(data.phone, 'IN');
      Object.assign(data, phoneNormalized);
    }
    
    // Check for duplicate by phoneE164 (if normalized successfully)
    if (data.phoneE164) {
      const existingByPhone = await Student.findOne({ phoneE164: data.phoneE164 });
      if (existingByPhone) {
        return NextResponse.json({ 
          message: "A student with this phone number already exists",
          error: "duplicate_phone" 
        }, { status: 409 });
      }
    }
    
    // validating there is no duplicate user by email
    const checking = await Student.findOne({ email: data.email })
    if (checking) {
      return NextResponse.json({ message: "This user already existing" }, { status: 409 })
    }
    
    // Ensure enrollmentDate is properly formatted
    if (data.enrollmentDate) {
      data.enrollmentDate = new Date(data.enrollmentDate).toISOString().split('T')[0];
    }
    
    const student = await Student.create(data);
    return NextResponse.json({ student }, { status: 200 });
  }
  catch (err) {
    console.error('Error creating student:', err);
    return NextResponse.json({ 
      message: "Something Went Wrong!!!", 
      error: err instanceof Error ? err.message : 'Unknown error' 
    }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  const data = await req.json();

  // Normalize phone number if it's being updated
  if (data.phone) {
    const phoneNormalized = normalizeForStorage(data.phone, 'IN');
    Object.assign(data, phoneNormalized);
    
    // Check for duplicate by phoneE164 (excluding current student)
    if (data.phoneE164) {
      const existingByPhone = await Student.findOne({ 
        phoneE164: data.phoneE164,
        _id: { $ne: id }
      });
      if (existingByPhone) {
        return NextResponse.json({ 
          message: "A student with this phone number already exists",
          error: "duplicate_phone" 
        }, { status: 409 });
      }
    }
  }

  // Ensure enrollmentDate is properly formatted
  if (data.enrollmentDate) {
    data.enrollmentDate = new Date(data.enrollmentDate).toISOString().split('T')[0];
  }

  console.log('PATCH student data:', data); // Debug log
  const student = await Student.findByIdAndUpdate(id, data, { new: true });
  return NextResponse.json({ student });
}

export async function DELETE(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  await Student.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
} 