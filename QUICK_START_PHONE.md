# Phone Normalization Quick Start Guide

## ✅ What's Been Implemented

A complete phone number normalization system that:
- Converts all phone numbers to E.164 format (+919876543210)
- Handles messy inputs (spaces, dashes, mixed formats)
- Detects and manages duplicates
- Provides audit capabilities
- Automatically normalizes on create/update

## 🚀 Quick Start

### Step 1: Test the System
```bash
npm run phone:test
```
This runs tests to verify normalization works correctly with various formats.

### Step 2: Create Database Indexes
```bash
npm run phone:indexes
```
Creates required indexes on the students collection.

### Step 3: Normalize Existing Data
```bash
npm run phone:normalize
```
Processes all existing students and normalizes their phone numbers.

**⚠️ Important:** Back up your database before running this!
```bash
mongodump --db your_db_name --out ./backup
```

### Step 4: Check Results
Visit: `http://localhost:3000/admin/api/phone-audit`

Or use curl:
```bash
curl http://localhost:3000/admin/api/phone-audit | json_pp
```

## 📊 What Gets Stored

For each student, the system now stores:

```javascript
{
  phone: "9876543210",              // Original field (backward compatible)
  phoneRaw: "9876543210",          // Original input
  phoneE164: "+919876543210",      // E.164 format
  phoneCountry: "IN",              // Country code
  phoneNational: "9876543210",     // National format
  phoneDigits: "919876543210"      // Digits only (for fuzzy search)
}
```

## 🔍 Supported Phone Formats

All these formats work:
- `9876543210` → `+919876543210`
- `+91 98765 43210` → `+919876543210`
- `919876543210` → `+919876543210`
- `+91-9876543210` → `+919876543210`
- `+4917623972719` → `+4917623972719` (Germany)
- `+965 6593 7492` → `+96565937492` (Kuwait)

## 🛡️ Duplicate Protection

**Automatic Prevention:**
- New students with duplicate phone numbers are rejected
- Returns HTTP 409 (Conflict) with error message
- Frontend can handle this gracefully

**During Backfill:**
- Oldest record kept as primary
- Newer duplicates linked via `mergedInto` field
- Primary record lists duplicates in `duplicates` array

## 📝 Common Tasks

### Check Phone Audit
```bash
curl http://localhost:3000/admin/api/phone-audit
```

Returns:
```json
{
  "summary": {
    "total": 1000,
    "withE164": 950,
    "missingE164": 50,
    "duplicateGroups": 5
  }
}
```

### Find Invalid Phone Numbers
In MongoDB:
```javascript
db.students.find({ 
  phoneE164: null, 
  phoneRaw: { $exists: true, $ne: '' } 
})
```

### Find Duplicates
```javascript
db.students.find({ 
  duplicates: { $exists: true, $ne: [] } 
})
```

## 🔧 Integration

### Creating Students

The API automatically normalizes phones:

```javascript
// Frontend code - no changes needed!
const response = await fetch('/admin/api/students', {
  method: 'POST',
  body: JSON.stringify({
    fullName: 'John Doe',
    phone: '9876543210',  // ← Automatically normalized
    email: 'john@example.com',
    // ... other fields
  })
});

// If duplicate phone:
// response.status === 409
// response.json() === { message: "A student with this phone number already exists" }
```

### Updating Students

Same automatic normalization:

```javascript
const response = await fetch('/admin/api/students?id=xxx', {
  method: 'PATCH',
  body: JSON.stringify({
    phone: '+91 98765 43210'  // ← Automatically normalized
  })
});
```

## 📈 Monitoring

### Regular Checks

Run audit weekly to monitor:
```bash
npm run phone:audit
```

Look for:
- ✅ High `withE164` percentage (>95%)
- ⚠️ Low `missingE164` count
- ⚠️ No new `duplicateGroups`

### Handling Issues

**Issue: Some phones not normalized**
- Check `sampleMissing` in audit response
- Verify phone numbers are valid
- Manually correct if needed

**Issue: Duplicate detected**
- Review in audit report
- Check if legitimate duplicate or error
- Manually merge data if needed

## 🎯 Best Practices

1. **Always include country code** for international numbers
2. **Run audit regularly** (weekly recommended)
3. **Monitor duplicate reports** for data quality
4. **Test new phone formats** before importing bulk data
5. **Backup before** running normalization scripts

## 📚 Files Reference

### Core Files
- `/src/lib/phone.ts` - Phone normalization library
- `/src/app/admin/api/students/route.ts` - Auto-normalization middleware
- `/src/app/admin/api/phone-audit/route.ts` - Audit endpoint

### Scripts
- `/scripts/testPhoneNormalization.ts` - Test suite
- `/scripts/normalizePhones.ts` - Backfill script
- `/scripts/ensureIndexes.ts` - Index creation

### Documentation
- `/PHONE_NORMALIZATION.md` - Comprehensive documentation
- `/QUICK_START_PHONE.md` - This file

## 🆘 Troubleshooting

### Script won't run
```bash
# Make sure dependencies are installed
npm install

# Try running with explicit path
npx ts-node --project tsconfig.scripts.json -r tsconfig-paths/register scripts/testPhoneNormalization.ts
```

### Database connection fails
Check your MongoDB connection string in `.env`:
```
MONGODB_URI=mongodb://localhost:27017/your_db_name
```

### Normalization not working
1. Check if indexes exist:
   ```bash
   npm run phone:indexes
   ```
2. Verify library is imported correctly
3. Check browser console for errors

## 🎉 Success Indicators

After setup, you should see:
- ✅ All tests passing (`npm run phone:test`)
- ✅ Indexes created successfully
- ✅ Audit shows high normalization percentage
- ✅ New students rejected for duplicate phones
- ✅ Phone numbers displayed consistently

## 📞 Support

For detailed documentation, see: `/PHONE_NORMALIZATION.md`

For technical details on functions and APIs, check the inline documentation in `/src/lib/phone.ts`

