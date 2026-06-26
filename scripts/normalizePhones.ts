import { getDb } from '../src/lib/mongo';
import { normalizeForStorage } from '../src/lib/phone';
import { ObjectId } from 'mongodb';

interface Student {
  _id: ObjectId;
  phone?: string;
  mobile?: string;
  phoneRaw?: string;
  phoneE164?: string;
  phoneCountry?: string;
  phoneNational?: string;
  phoneDigits?: string;
  createdAt?: Date | string;
  duplicates?: ObjectId[];
  mergedInto?: ObjectId;
  status?: string;
}

async function normalizePhones() {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error('Database connection failed');
    }

    console.log('Starting phone number normalization...\n');

    const studentsCollection = db.collection<Student>('students');

    // Get all students
    const allStudents = await studentsCollection.find({}).toArray();
    console.log(`Found ${allStudents.length} students to process\n`);

    let processed = 0;
    let normalized = 0;
    let skipped = 0;
    let duplicatesFound = 0;
    const e164Map = new Map<string, Student>();

    // First pass: normalize and detect duplicates
    for (const student of allStudents) {
      processed++;
      
      // Get the phone number from phone or mobile field
      const rawPhone = student.phone || student.mobile || student.phoneRaw || '';
      
      if (!rawPhone || typeof rawPhone !== 'string') {
        console.log(`⚠️  Skipping student ${student._id}: No phone number`);
        skipped++;
        continue;
      }

      // Normalize the phone number
      const normalized_data = normalizeForStorage(rawPhone, 'IN');

      console.log(`Processing: ${rawPhone} -> ${normalized_data.phoneE164 || 'INVALID'}`);

      // Check for E164 duplicates
      if (normalized_data.phoneE164) {
        const existing = e164Map.get(normalized_data.phoneE164);
        
        if (existing) {
          // Duplicate found - determine which one is older
          const existingDate = existing.createdAt 
            ? new Date(existing.createdAt).getTime() 
            : 0;
          const currentDate = student.createdAt 
            ? new Date(student.createdAt).getTime() 
            : 0;

          if (currentDate < existingDate) {
            // Current student is older, make it the primary
            console.log(`  🔄 Duplicate found: Making ${student._id} primary (older)`);
            
            // Update the map
            e164Map.set(normalized_data.phoneE164, student);
            
            // Mark existing as duplicate
            await studentsCollection.updateOne(
              { _id: existing._id },
              {
                $set: {
                  phoneRaw: normalized_data.phoneRaw,
                  phoneE164: normalized_data.phoneE164 || undefined,
                  phoneCountry: normalized_data.phoneCountry || undefined,
                  phoneNational: normalized_data.phoneNational || undefined,
                  phoneDigits: normalized_data.phoneDigits || undefined,
                  mergedInto: student._id,
                  isDuplicate: true,
                }
              }
            );

            // Update current as primary and add existing to duplicates
            await studentsCollection.updateOne(
              { _id: student._id },
              {
                $set: {
                  phoneRaw: normalized_data.phoneRaw,
                  phoneE164: normalized_data.phoneE164 || undefined,
                  phoneCountry: normalized_data.phoneCountry || undefined,
                  phoneNational: normalized_data.phoneNational || undefined,
                  phoneDigits: normalized_data.phoneDigits || undefined,
                },
                $addToSet: { duplicates: existing._id }
              }
            );
          } else {
            // Existing student is older or same age, keep it as primary
            console.log(`  🔄 Duplicate found: ${student._id} marked as duplicate of ${existing._id}`);
            
            // Mark current as duplicate
            await studentsCollection.updateOne(
              { _id: student._id },
              {
                $set: {
                  phoneRaw: normalized_data.phoneRaw,
                  phoneE164: normalized_data.phoneE164 || undefined,
                  phoneCountry: normalized_data.phoneCountry || undefined,
                  phoneNational: normalized_data.phoneNational || undefined,
                  phoneDigits: normalized_data.phoneDigits || undefined,
                  mergedInto: existing._id,
                  isDuplicate: true,
                }
              }
            );

            // Add current to existing's duplicates array
            await studentsCollection.updateOne(
              { _id: existing._id },
              {
                $addToSet: { duplicates: student._id }
              }
            );
          }
          
          duplicatesFound++;
        } else {
          // No duplicate, just update
          e164Map.set(normalized_data.phoneE164, student);
          
          await studentsCollection.updateOne(
            { _id: student._id },
            {
              $set: {
                phoneRaw: normalized_data.phoneRaw,
                phoneE164: normalized_data.phoneE164 || undefined,
                phoneCountry: normalized_data.phoneCountry || undefined,
                phoneNational: normalized_data.phoneNational || undefined,
                phoneDigits: normalized_data.phoneDigits || undefined,
              },
              $unset: { mergedInto: '', isDuplicate: '' }
            }
          );
        }
        
        normalized++;
      } else {
        // E164 is null, still save the raw and digits
        console.log(`  ⚠️  Could not parse to E164, saving raw data`);
        
        await studentsCollection.updateOne(
          { _id: student._id },
          {
            $set: {
              phoneRaw: normalized_data.phoneRaw,
              phoneE164: normalized_data.phoneE164 || undefined,
              phoneCountry: normalized_data.phoneCountry || undefined,
              phoneNational: normalized_data.phoneNational || undefined,
              phoneDigits: normalized_data.phoneDigits || undefined,
            },
            $unset: { mergedInto: '', isDuplicate: '' }
          }
        );
        
        skipped++;
      }
    }

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('📊 NORMALIZATION SUMMARY');
    console.log('='.repeat(60));
    console.log(`Total processed:       ${processed}`);
    console.log(`Successfully normalized: ${normalized}`);
    console.log(`Skipped/Invalid:       ${skipped}`);
    console.log(`Duplicates found:      ${duplicatesFound}`);
    console.log(`Unique E164 numbers:   ${e164Map.size}`);
    console.log('='.repeat(60));

    console.log('\n✅ Phone normalization completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Failed to normalize phones:', error);
    process.exit(1);
  }
}

normalizePhones();

