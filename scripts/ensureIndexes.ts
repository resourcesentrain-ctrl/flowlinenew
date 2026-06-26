import { getDb } from '../src/lib/mongo';

async function ensurePhoneIndexes() {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error('Database connection failed');
    }

    console.log('Creating phone number indexes...');

    const studentsCollection = db.collection('students');

    // Create unique index on phoneE164 (sparse to skip null values)
    try {
      await studentsCollection.createIndex(
        { phoneE164: 1 },
        { 
          unique: true, 
          sparse: true, 
          name: 'uniq_phoneE164' 
        }
      );
      console.log('✓ Created unique index on phoneE164');
    } catch (error: unknown) {
      const err = error as { code?: number };
      if (err.code === 85) {
        console.log('✓ Index uniq_phoneE164 already exists');
      } else {
        console.error('Error creating phoneE164 index:', error);
      }
    }

    // Create index on phoneDigits for fuzzy matching
    try {
      await studentsCollection.createIndex(
        { phoneDigits: 1 },
        { name: 'phoneDigits_idx' }
      );
      console.log('✓ Created index on phoneDigits');
    } catch (error: unknown) {
      const err = error as { code?: number };
      if (err.code === 85) {
        console.log('✓ Index phoneDigits_idx already exists');
      } else {
        console.error('Error creating phoneDigits index:', error);
      }
    }

    // Create index on phoneRaw for reference
    try {
      await studentsCollection.createIndex(
        { phoneRaw: 1 },
        { name: 'phoneRaw_idx' }
      );
      console.log('✓ Created index on phoneRaw');
    } catch (error: unknown) {
      const err = error as { code?: number };
      if (err.code === 85) {
        console.log('✓ Index phoneRaw_idx already exists');
      } else {
        console.error('Error creating phoneRaw index:', error);
      }
    }

    console.log('\n✅ All phone indexes ensured successfully');
    process.exit(0);
  } catch (error) {
    console.error('Failed to ensure indexes:', error);
    process.exit(1);
  }
}

ensurePhoneIndexes();

