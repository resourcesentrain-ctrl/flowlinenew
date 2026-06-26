# Phone Number Normalization System

This document describes the phone number normalization system implemented for the Flowline application.

## Overview

The system normalizes all phone numbers to E.164 format, handles duplicates, and maintains data consistency across the application.

## Architecture

### 1. Core Library (`/src/lib/phone.ts`)

The phone utility library provides:

- **`normalizeForStorage(input, assumedCountry?)`**: Main function to normalize a phone number for storage
- **`toE164(input, defaultCountry?)`**: Converts phone to E.164 format
- **`digitsOnly(input)`**: Extracts only digits from a string
- **`guessDefaultCountryFromNumber(input)`**: Guesses country code from number
- **`equalPhones(a, b, defaultCountry?)`**: Compares two phone numbers for equality
- **`formatForDisplay(input, defaultCountry?)`**: Formats phone for display

### 2. Database Schema

Each student record now includes:

```typescript
{
  phone: string,              // Original input (backward compatible)
  phoneRaw: string,          // Original input (canonical field)
  phoneE164: string | null,  // E.164 format (e.g., +919876543210)
  phoneCountry: string | null, // ISO2 country code (e.g., 'IN')
  phoneNational: string | null, // National format digits (e.g., 9876543210)
  phoneDigits: string | null, // Digits only from E.164 (e.g., 919876543210)
  
  // Duplicate management
  duplicates: ObjectId[],    // Array of duplicate student IDs
  mergedInto: ObjectId,      // Points to primary record if this is a duplicate
  isDuplicate: boolean       // Flag indicating duplicate status
}
```

### 3. Database Indexes

Three indexes are created for efficient querying:

```typescript
{ phoneE164: 1 }    // Unique, sparse index
{ phoneDigits: 1 }  // For fuzzy matching
{ phoneRaw: 1 }     // For reference
```

### 4. API Middleware

All student create/update operations automatically normalize phone numbers:

**POST `/admin/api/students`**
- Normalizes phone on create
- Checks for duplicates by phoneE164
- Returns 409 if duplicate found

**PATCH `/admin/api/students?id=xxx`**
- Normalizes phone on update
- Checks for duplicates (excluding current student)
- Returns 409 if duplicate found

### 5. Admin Audit Endpoint

**GET `/admin/api/phone-audit`**

Returns comprehensive statistics:

```json
{
  "success": true,
  "summary": {
    "total": 1000,
    "withE164": 950,
    "missingE164": 50,
    "duplicateGroups": 5,
    "totalDuplicateRecords": 12,
    "mergedRecords": 7,
    "primaryRecordsWithDuplicates": 5
  },
  "duplicatesByE164": [
    {
      "e164": "+919876543210",
      "count": 3,
      "students": [...]
    }
  ],
  "sampleMissing": [...],
  "timestamp": "2025-10-10T..."
}
```

## Usage

### Running Scripts

#### 1. Test Phone Normalization
```bash
npm run phone:test
```

Tests the normalization with various phone formats.

#### 2. Create Database Indexes
```bash
npm run phone:indexes
```

Creates required indexes on the students collection.

#### 3. Backfill Existing Data
```bash
npm run phone:normalize
```

Normalizes all existing student phone numbers:
- Processes all students
- Handles duplicates automatically
- Keeps oldest record as primary
- Links duplicates to primary record
- Provides detailed summary

### Duplicate Handling

When duplicates are found during backfill:

1. The student with the **earliest `createdAt`** is kept as the primary record
2. Newer duplicates are marked with:
   - `mergedInto`: Points to primary student's `_id`
   - `isDuplicate: true`
3. Primary record gets an array of duplicate IDs in `duplicates` field

Example:
```javascript
// Primary record (oldest)
{
  _id: "abc123",
  phoneE164: "+919876543210",
  duplicates: ["def456", "ghi789"],
  createdAt: "2024-01-01"
}

// Duplicate record
{
  _id: "def456",
  phoneE164: "+919876543210",
  mergedInto: "abc123",
  isDuplicate: true,
  createdAt: "2024-02-01"
}
```

## Supported Phone Formats

The system handles various input formats:

### Indian Numbers
- `+91 94966 78788` → `+919496678788`
- `94471 49524` → `+919447149524` (assumes +91)
- `9207269774` → `+919207269774` (assumes +91)
- `919496678788` → `+919496678788`
- `+91-9876543210` → `+919876543210`

### International Numbers
- `+4917623972719` → `+4917623972719` (Germany)
- `+965 6593 7492` → `+96565937492` (Kuwait)
- `+1 555 123 4567` → `+15551234567` (US)

### Edge Cases
- Handles multiple spaces, dashes, parentheses
- Strips leading zeros correctly
- Tolerates missing country codes (assumes India by default)
- Stores raw input even if E.164 conversion fails

## API Integration

### Creating a Student

```typescript
const response = await fetch('/admin/api/students', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    fullName: 'John Doe',
    phone: '9876543210',  // Will be normalized automatically
    email: 'john@example.com',
    course: 'Digital Marketing',
    // ... other fields
  })
});

// Returns 409 if phone number already exists
```

### Updating a Student

```typescript
const response = await fetch('/admin/api/students?id=xxx', {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    phone: '+91 98765 43210'  // Will be normalized automatically
  })
});
```

### Checking Phone Audit

```typescript
const response = await fetch('/admin/api/phone-audit');
const data = await response.json();

console.log(`Total students: ${data.summary.total}`);
console.log(`Normalized: ${data.summary.withE164}`);
console.log(`Duplicates: ${data.summary.duplicateGroups}`);
```

## Migration Steps

To migrate your existing system:

1. **Install dependencies** (already done)
   ```bash
   npm install libphonenumber-js
   ```

2. **Create indexes**
   ```bash
   npm run phone:indexes
   ```

3. **Test normalization**
   ```bash
   npm run phone:test
   ```

4. **Backup your database**
   ```bash
   mongodump --db your_db_name
   ```

5. **Run backfill script**
   ```bash
   npm run phone:normalize
   ```

6. **Check audit report**
   ```bash
   curl http://localhost:3000/admin/api/phone-audit
   ```

7. **Review duplicates**
   - Check the audit report for duplicate groups
   - Manually review and merge if needed
   - Duplicates are automatically linked but not deleted

## Maintenance

### Regular Checks

Run the audit endpoint periodically to monitor:
- Phone normalization coverage
- New duplicates
- Invalid phone numbers

### Handling New Duplicates

If duplicates are detected after the initial backfill:

1. Review the duplicate groups in the audit report
2. Decide which record to keep as primary
3. Manually merge data if needed
4. The system prevents new duplicates from being created

### Query Examples

Find students with invalid phone numbers:
```javascript
db.students.find({ phoneE164: null, phoneRaw: { $exists: true, $ne: '' } })
```

Find duplicate groups:
```javascript
db.students.find({ duplicates: { $exists: true, $ne: [] } })
```

Find merged records:
```javascript
db.students.find({ mergedInto: { $exists: true } })
```

## Troubleshooting

### Issue: Phone number not normalizing

**Possible causes:**
- Invalid phone number format
- Missing country code and number doesn't match Indian format
- Number too short or too long

**Solution:**
- Check the `phoneRaw` field to see what was input
- Verify the number is valid
- Manually correct in the database if needed

### Issue: Duplicate error when it shouldn't be a duplicate

**Possible causes:**
- Same person enrolled twice with same phone
- Database inconsistency

**Solution:**
- Check the `duplicates` field on the primary record
- Review the audit report
- If legitimate duplicate, keep it; otherwise contact admin

### Issue: Country code not detected correctly

**Possible causes:**
- Ambiguous phone format
- Missing country code

**Solution:**
- Always include country code for international numbers
- System assumes India (+91) by default
- Can be manually corrected in database

## Performance Considerations

- **Indexes**: All phone fields are indexed for fast lookups
- **Sparse index**: Only records with phoneE164 are indexed uniquely
- **Batch processing**: Backfill script processes in memory (suitable for <100k records)
- **API validation**: Duplicate checks use indexed fields for fast queries

## Security Notes

- Phone numbers are stored in plain text (not encrypted)
- No PII is exposed in logs
- Audit endpoint should be protected by admin authentication
- Consider adding rate limiting to prevent abuse

## Future Enhancements

Potential improvements:

1. **Phone verification**: Add SMS verification flow
2. **Fuzzy matching**: Find similar numbers with typos
3. **Auto-merge**: Automatically merge obvious duplicates
4. **Phone history**: Track phone number changes
5. **Bulk import**: Handle phone normalization during CSV import
6. **Country detection**: Auto-detect country from other fields (address, etc.)

## Support

For issues or questions:
1. Check the audit endpoint for data quality issues
2. Review logs for normalization errors
3. Test with the test script to verify behavior
4. Contact system administrator for database issues

