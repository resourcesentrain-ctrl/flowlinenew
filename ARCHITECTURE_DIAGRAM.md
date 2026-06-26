# Phone Normalization System - Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           FRONTEND (React/Next.js)                      │
│                                                                         │
│  ┌─────────────────┐         ┌──────────────────┐                     │
│  │ Student Form    │         │ Student List     │                     │
│  │ - Create/Edit   │────────▶│ - View           │                     │
│  │ - Phone Input   │         │ - Search         │                     │
│  └─────────────────┘         └──────────────────┘                     │
│         │                              │                               │
│         │ POST/PATCH                   │ GET                          │
│         ▼                              ▼                               │
└─────────────────────────────────────────────────────────────────────────┘
                                 │
                                 │ HTTP Request
                                 ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        API ROUTES (Next.js API)                         │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────┐     │
│  │  /admin/api/students                                         │     │
│  │                                                               │     │
│  │  POST /admin/api/students                                   │     │
│  │  ┌────────────────────────────────────────────────────┐    │     │
│  │  │ 1. Receive request with phone number              │    │     │
│  │  │ 2. Call normalizeForStorage(phone, 'IN')         │    │     │
│  │  │ 3. Check for duplicate phoneE164                  │    │     │
│  │  │ 4. Return 409 if duplicate exists                 │    │     │
│  │  │ 5. Create student with normalized fields          │    │     │
│  │  └────────────────────────────────────────────────────┘    │     │
│  │                                                               │     │
│  │  PATCH /admin/api/students?id=xxx                           │     │
│  │  ┌────────────────────────────────────────────────────┐    │     │
│  │  │ 1. Receive update with phone number               │    │     │
│  │  │ 2. Call normalizeForStorage(phone, 'IN')         │    │     │
│  │  │ 3. Check for duplicate (excluding current)        │    │     │
│  │  │ 4. Return 409 if duplicate exists                 │    │     │
│  │  │ 5. Update student with normalized fields          │    │     │
│  │  └────────────────────────────────────────────────────┘    │     │
│  └──────────────────────────────────────────────────────────────┘     │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────┐     │
│  │  /admin/api/phone-audit                                      │     │
│  │                                                               │     │
│  │  GET /admin/api/phone-audit                                 │     │
│  │  ┌────────────────────────────────────────────────────┐    │     │
│  │  │ 1. Count total students                           │    │     │
│  │  │ 2. Count with/without E164                        │    │     │
│  │  │ 3. Aggregate duplicate groups                     │    │     │
│  │  │ 4. Return comprehensive statistics                │    │     │
│  │  └────────────────────────────────────────────────────┘    │     │
│  └──────────────────────────────────────────────────────────────┘     │
│                                                                         │
│                        ▲                                                │
│                        │                                                │
│                        │ imports                                        │
│                        │                                                │
└────────────────────────┼────────────────────────────────────────────────┘
                         │
                         │
┌────────────────────────▼────────────────────────────────────────────────┐
│                    PHONE UTILITY LIBRARY                                │
│                    /src/lib/phone.ts                                    │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────┐     │
│  │  normalizeForStorage(input, assumedCountry)                  │     │
│  │  ├─▶ toE164(input, defaultCountry)                          │     │
│  │  │   ├─▶ guessDefaultCountryFromNumber(input)              │     │
│  │  │   │   └─▶ Returns 'IN', 'KW', 'DE', etc.                │     │
│  │  │   │                                                        │     │
│  │  │   ├─▶ parsePhoneNumber(cleaned, country)                 │     │
│  │  │   │   └─▶ Uses libphonenumber-js                         │     │
│  │  │   │                                                        │     │
│  │  │   └─▶ Returns { e164, country, national, digits }        │     │
│  │  │                                                            │     │
│  │  └─▶ Returns {                                               │     │
│  │        phoneRaw: "9876543210"                                │     │
│  │        phoneE164: "+919876543210"                            │     │
│  │        phoneCountry: "IN"                                    │     │
│  │        phoneNational: "9876543210"                           │     │
│  │        phoneDigits: "919876543210"                           │     │
│  │      }                                                        │     │
│  └──────────────────────────────────────────────────────────────┘     │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────┐     │
│  │  Other Utility Functions:                                    │     │
│  │  • equalPhones(a, b, defaultCountry)                        │     │
│  │  • formatForDisplay(input, defaultCountry)                  │     │
│  │  • digitsOnly(input)                                         │     │
│  └──────────────────────────────────────────────────────────────┘     │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
                                 │
                                 │ saves to
                                 ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                       MONGODB DATABASE                                  │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────┐     │
│  │  students Collection                                         │     │
│  │                                                               │     │
│  │  {                                                            │     │
│  │    _id: ObjectId("..."),                                    │     │
│  │    fullName: "John Doe",                                    │     │
│  │    email: "john@example.com",                               │     │
│  │                                                               │     │
│  │    // Legacy field (backward compatible)                    │     │
│  │    phone: "9876543210",                                     │     │
│  │                                                               │     │
│  │    // Normalized phone fields                               │     │
│  │    phoneRaw: "9876543210",           ◄── Original input     │     │
│  │    phoneE164: "+919876543210",       ◄── E.164 format       │     │
│  │    phoneCountry: "IN",               ◄── Country code       │     │
│  │    phoneNational: "9876543210",      ◄── National format    │     │
│  │    phoneDigits: "919876543210",      ◄── Digits only        │     │
│  │                                                               │     │
│  │    // Duplicate management                                  │     │
│  │    duplicates: [ObjectId("...")],    ◄── If primary         │     │
│  │    mergedInto: ObjectId("..."),      ◄── If duplicate       │     │
│  │    isDuplicate: false,               ◄── Duplicate flag     │     │
│  │                                                               │     │
│  │    // Other fields                                           │     │
│  │    course: "...",                                            │     │
│  │    createdAt: ISODate("..."),                               │     │
│  │    updatedAt: ISODate("...")                                │     │
│  │  }                                                            │     │
│  └──────────────────────────────────────────────────────────────┘     │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────┐     │
│  │  Indexes:                                                    │     │
│  │  • { phoneE164: 1 }  [unique, sparse]  ◄── Prevent dupes   │     │
│  │  • { phoneDigits: 1 }                  ◄── Fuzzy search     │     │
│  │  • { phoneRaw: 1 }                     ◄── Original lookup  │     │
│  └──────────────────────────────────────────────────────────────┘     │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

## Data Flow Diagrams

### 1. Creating a New Student

```
User Input            API Layer              Phone Library         Database
─────────            ─────────              ─────────────         ────────

"9876543210"
    │
    │ POST /api/students
    ├─────────────────▶ Receive request
    │                         │
    │                         │ normalizeForStorage()
    │                         ├────────────────▶ Parse number
    │                         │                      │
    │                         │                      │ Check format
    │                         │                      │ Guess country: IN
    │                         │                      │ Parse with lib
    │                         │                      │
    │                         │ ◀────────────────────┤
    │                         │ {
    │                         │   phoneRaw: "9876543210"
    │                         │   phoneE164: "+919876543210"
    │                         │   phoneCountry: "IN"
    │                         │   phoneNational: "9876543210"
    │                         │   phoneDigits: "919876543210"
    │                         │ }
    │                         │
    │                         │ Check duplicate
    │                         │ by phoneE164
    │                         ├────────────────────────────▶ Query
    │                         │                                   │
    │                         │                                   │ Search index
    │                         │                                   │ phoneE164
    │                         │ ◀─────────────────────────────────┤
    │                         │ No duplicate found
    │                         │
    │                         │ Create student
    │                         ├────────────────────────────▶ Insert
    │ ◀─────────────────────┤                                   │
    │ 200 OK                 │                                   │ Save all
    │ Student created        │                                   │ phone fields
    │                         │                                   │
```

### 2. Duplicate Phone Number Detected

```
User Input            API Layer              Phone Library         Database
─────────            ─────────              ─────────────         ────────

"9876543210"
(already exists)
    │
    │ POST /api/students
    ├─────────────────▶ Receive request
    │                         │
    │                         │ normalizeForStorage()
    │                         ├────────────────▶ Parse number
    │                         │ ◀────────────────┤
    │                         │ phoneE164: "+919876543210"
    │                         │
    │                         │ Check duplicate
    │                         ├────────────────────────────▶ Query
    │                         │                                   │
    │                         │                                   │ Find match
    │                         │ ◀─────────────────────────────────┤
    │                         │ Duplicate exists!
    │                         │
    │ ◀─────────────────────┤
    │ 409 Conflict           
    │ "Phone already exists" 
    │                         
```

### 3. Backfill Process

```
Script                Database              Phone Library
──────                ────────              ─────────────

npm run 
phone:normalize
    │
    │ Read all students
    ├──────────────────▶ Find all
    │                         │
    │ ◀────────────────────────┤
    │ Array of students
    │
    │ For each student:
    │
    │ Get raw phone
    │ "9876543210"
    │                   normalizeForStorage()
    ├─────────────────────────────────────▶ Parse
    │                                             │
    │ ◀───────────────────────────────────────────┤
    │ Normalized data
    │
    │ Check if E164 exists
    │ in Map
    │
    │ If new:
    │   Add to Map
    │   Update record    ───────────────▶ Update
    │
    │ If duplicate:
    │   Compare createdAt
    │   Keep older as primary
    │   Link newer to primary ──────────▶ Update both
    │
    │ Continue...
    │
    │ Print summary
    │ - Total processed
    │ - Normalized count
    │ - Duplicate count
    │
```

### 4. Audit Endpoint

```
Request              API Layer              Database
───────              ─────────              ────────

GET /api/phone-audit
    │
    ├─────────────────▶ Process request
    │                         │
    │                         │ Count queries
    │                         ├─────────────────────▶ Count total
    │                         │                            │
    │                         │ ◀──────────────────────────┤
    │                         │ total: 1000
    │                         │
    │                         ├─────────────────────▶ Count with E164
    │                         │ ◀──────────────────────────┤
    │                         │ withE164: 950
    │                         │
    │                         ├─────────────────────▶ Aggregate duplicates
    │                         │                            │
    │                         │ ◀──────────────────────────┤
    │                         │ duplicateGroups: [...]
    │                         │
    │ ◀─────────────────────┤
    │ {
    │   summary: {
    │     total: 1000,
    │     withE164: 950,
    │     ...
    │   },
    │   duplicatesByE164: [...]
    │ }
```

## Component Interactions

```
┌─────────────────────────────────────────────────────────────┐
│                     SCRIPTS (One-time)                      │
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │ Test Suite   │  │ Create       │  │ Normalize    │    │
│  │              │  │ Indexes      │  │ Existing     │    │
│  │ testPhone    │  │              │  │ Data         │    │
│  │ Normalization│  │ ensureIndexes│  │              │    │
│  │              │  │              │  │ normalize    │    │
│  │              │  │              │  │ Phones       │    │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘    │
│         │                 │                 │              │
│         └─────────────────┴─────────────────┘              │
│                           │                                │
│                    Uses Phone Library                      │
└───────────────────────────┼────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   RUNTIME (Continuous)                      │
│                                                             │
│  ┌────────────────────────────────────────────────┐        │
│  │              API Endpoints                     │        │
│  │  ┌──────────────┐  ┌──────────────────────┐   │        │
│  │  │   Students   │  │    Phone Audit       │   │        │
│  │  │   CRUD       │  │    Monitoring        │   │        │
│  │  │              │  │                      │   │        │
│  │  └──────┬───────┘  └──────────┬───────────┘   │        │
│  │         │                     │               │        │
│  │         └───────────┬─────────┘               │        │
│  │                     │                          │        │
│  │              Uses Phone Library                │        │
│  └─────────────────────┼──────────────────────────┘        │
│                        │                                   │
│                        ▼                                   │
│              ┌──────────────────┐                         │
│              │  Phone Library   │                         │
│              │  /lib/phone.ts   │                         │
│              │                  │                         │
│              │  • normalize     │                         │
│              │  • validate      │                         │
│              │  • compare       │                         │
│              │  • format        │                         │
│              └──────────────────┘                         │
│                        │                                   │
│                        ▼                                   │
│              ┌──────────────────┐                         │
│              │    MongoDB       │                         │
│              │                  │                         │
│              │  • students      │                         │
│              │  • indexes       │                         │
│              └──────────────────┘                         │
└─────────────────────────────────────────────────────────────┘
```

## File Structure

```
flowline/
│
├── src/
│   ├── lib/
│   │   └── phone.ts ★              # Core phone normalization library
│   │
│   └── app/
│       └── admin/
│           └── api/
│               ├── students/
│               │   └── route.ts ★  # Auto-normalization on CRUD
│               │
│               └── phone-audit/
│                   └── route.ts ★  # Audit endpoint
│
├── scripts/
│   ├── ensureIndexes.ts ★         # Create database indexes
│   ├── normalizePhones.ts ★       # Backfill existing data
│   └── testPhoneNormalization.ts ★ # Test suite
│
├── PHONE_NORMALIZATION.md ★       # Comprehensive documentation
├── QUICK_START_PHONE.md ★         # Quick start guide
├── PHONE_SYSTEM_SUMMARY.md ★      # Implementation summary
├── MIGRATION_CHECKLIST.md ★       # Deployment checklist
├── ARCHITECTURE_DIAGRAM.md ★      # This file
│
├── package.json                    # Updated with scripts
└── tsconfig.scripts.json ★        # TypeScript config for scripts

★ = New or modified files
```

## Technology Stack

```
┌─────────────────────────────────────────┐
│          Application Stack              │
│                                         │
│  Frontend: React + Next.js              │
│  Backend: Next.js API Routes            │
│  Database: MongoDB + Mongoose           │
│  Language: TypeScript                   │
│                                         │
│  Phone Library: libphonenumber-js       │
│  Validation: E.164 standard             │
│  Indexing: MongoDB indexes              │
└─────────────────────────────────────────┘
```

## Security & Performance

### Indexes for Performance
```
phoneE164 Index (Unique, Sparse)
├─ O(log n) lookup time
├─ Prevents duplicate phones
└─ Only indexes valid E164 numbers

phoneDigits Index
├─ Fast fuzzy matching
├─ O(log n) lookup
└─ All numbers indexed

phoneRaw Index
├─ Original value lookup
└─ Historical reference
```

### Data Integrity
```
Normalization Layer
├─ Validate on input
├─ Store original (phoneRaw)
├─ Parse to E.164
├─ Check duplicates
└─ Atomic operations
```

---

This architecture provides:
- ✅ Consistent phone format (E.164)
- ✅ Duplicate prevention
- ✅ Fast lookups (indexed)
- ✅ International support
- ✅ Backward compatibility
- ✅ Data integrity
- ✅ Comprehensive auditing

