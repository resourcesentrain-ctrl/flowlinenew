# Flowline

A comprehensive post-sales operations management platform designed specifically for EdTech organizations. Flowline streamlines customer management, course operations, batch management, kit dispatch, and other critical operational workflows while seamlessly integrating with TrackX CRM (presales), exam management systems, and the ProLearn online learning platform.

## 🚀 Overview

Flowline is an all-in-one operations management solution that bridges the gap between presales (TrackX CRM) and online learning (ProLearn), providing a unified platform to manage the complete student lifecycle from enrollment to course completion.

## ✨ Key Features

### Customer Management
- 👥 **Student Management** - Comprehensive student profiles, enrollment tracking, and history
- 🎓 **Teacher Management** - Teacher profiles, assignment, and performance tracking
- 📊 **Role-Based Access** - Granular permissions for different user roles
- 🔍 **Advanced Search & Filters** - Quickly locate students, teachers, and records

### Course & Batch Management
- 📚 **Course Management** - Create, update, and manage courses with detailed configurations
- 👥 **Batch Management** - Organize students into batches with scheduling and capacity management
- 📅 **Schedule Management** - Timetable creation, class scheduling, and calendar integration
- 📈 **Progress Tracking** - Monitor student progress across courses and batches

### Operations Management
- 📦 **Kit Dispatch System** - Track and manage course material and kit shipments
- 📋 **Inventory Management** - Manage educational materials and resources
- 🚚 **Dispatch Tracking** - Real-time tracking of dispatched items to students
- ✅ **Delivery Confirmation** - Automated delivery status updates

### Integration Capabilities
- 🔗 **TrackX CRM Integration** - Seamless data flow from presales CRM to operations
  - Automatic student data sync from presales to post-sales
  - Enrollment pipeline management
  - Lead conversion tracking
- 📝 **Exam Management Platform** - Integration with exam and assessment systems
  - Exam scheduling and coordination
  - Result synchronization
  - Performance analytics
- 🎓 **ProLearn Platform Integration** - Connect with online learning platform
  - Course content synchronization
  - Progress data exchange
  - Enrollment management
  - Completion tracking

### Reporting & Analytics
- 📊 **Operational Dashboards** - Real-time insights into operations
- 📈 **Student Analytics** - Performance tracking and engagement metrics
- 📦 **Dispatch Reports** - Inventory and shipping analytics
- 💼 **Business Intelligence** - Comprehensive reporting for decision-making

## 🛠️ Tech Stack

### Core Framework
- **Next.js** - React framework with App Router for server and client components
- **TypeScript** - Type-safe development across the entire stack
- **React** - Modern UI library for building interactive interfaces

### Database & ORM
- **Drizzle ORM** - Type-safe database toolkit
- **PostgreSQL/MySQL** - Relational database for structured data
- **Database Migrations** - Version-controlled schema management

### Integration & APIs
- **RESTful APIs** - Standard API architecture for integrations
- **Webhooks** - Real-time event notifications
- **API Authentication** - Secure API access for external systems

### UI & Styling
- **Tailwind CSS** - Utility-first CSS framework
- **Modern UI Components** - Responsive and accessible design

## 📋 Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- PostgreSQL or MySQL database
- Access credentials for integrated platforms:
  - TrackX CRM API credentials
  - Exam Management Platform API
  - ProLearn Platform API
- Environment variables configured (see Installation section)

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/WydexMedia/flowline.git
   cd flowline
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables**
   
   Create a `.env.local` file in the root directory:
   ```env
   # Database
   DATABASE_URL=your_database_connection_string
   DRIZZLE_DATABASE_URL=your_drizzle_database_url
   
   # Application
   NODE_ENV=development
   PORT=3000
   NEXT_PUBLIC_API_URL=http://localhost:3000
   API_BASE_URL=http://localhost:3000/api
   
   # TrackX CRM Integration
   TRACKX_CRM_API_KEY=your_trackx_api_key
   TRACKX_CRM_BASE_URL=https://api.trackx.com
   TRACKX_CRM_WEBHOOK_SECRET=your_webhook_secret
   
   # Exam Management Platform
   EXAM_PLATFORM_API_KEY=your_exam_platform_api_key
   EXAM_PLATFORM_BASE_URL=https://api.examplatform.com
   
   # ProLearn Platform Integration
   PROLEARN_API_KEY=your_prolearn_api_key
   PROLEARN_BASE_URL=https://api.prolearn.com
   PROLEARN_WEBHOOK_SECRET=your_prolearn_webhook_secret
   
   # Authentication & Security
   JWT_SECRET=your_jwt_secret_key
   SESSION_SECRET=your_session_secret
   
   # Kit Dispatch & Shipping
   SHIPPING_API_KEY=your_shipping_service_api_key
   SHIPPING_SERVICE_URL=https://api.shipping.com
   ```

4. **Set up the database**
   
   Run database migrations using Drizzle:
   ```bash
   # Generate migration files
   npm run db:generate
   
   # Push schema to database
   npm run db:push
   
   # Or run migrations
   npm run db:migrate
   ```

5. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

6. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
flowline/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API routes
│   │   │   ├── students/      # Student management endpoints
│   │   │   ├── teachers/      # Teacher management endpoints
│   │   │   ├── courses/       # Course management endpoints
│   │   │   ├── batches/       # Batch management endpoints
│   │   │   ├── dispatch/      # Kit dispatch endpoints
│   │   │   ├── integrations/  # Integration endpoints
│   │   │   └── ...
│   │   ├── dashboard/         # Dashboard pages
│   │   ├── students/          # Student management UI
│   │   ├── teachers/          # Teacher management UI
│   │   ├── courses/           # Course management UI
│   │   └── ...
│   ├── lib/                   # Utility functions
│   │   ├── db/               # Database configuration
│   │   ├── integrations/     # Integration clients
│   │   │   ├── trackx/       # TrackX CRM integration
│   │   │   ├── exam/         # Exam platform integration
│   │   │   └── prolearn/     # ProLearn integration
│   │   └── ...
│   ├── schemas/              # Database schemas
│   ├── types/                # TypeScript types
│   └── components/           # React components
├── scripts/                  # Utility scripts
│   ├── migrations/           # Migration scripts
│   └── ...
├── public/                   # Static assets
├── drizzle.config.ts         # Drizzle ORM configuration
├── package.json              # Dependencies
├── tsconfig.json             # TypeScript config
├── ARCHITECTURE_DIAGRAM.md   # System architecture
├── PHONE_NORMALIZATION.md    # Phone system documentation
├── PHONE_SYSTEM_SUMMARY.md   # Phone system overview
├── QUICK_START_PHONE.md      # Phone quick start
└── MIGRATION_CHECKLIST.md    # Migration guide
```

## 🔌 Integrations

### TrackX CRM Integration

Flowline integrates with TrackX CRM to automatically sync presales data:

- **Lead Conversion** - Automatically create student records when leads convert
- **Data Sync** - Bi-directional sync of student information
- **Enrollment Pipeline** - Track enrollment status from CRM to operations
- **Webhooks** - Real-time updates from TrackX CRM events

```typescript
// Example: Sync student from TrackX CRM
POST /api/integrations/trackx/sync-student
{
  "leadId": "trackx_lead_123",
  "enrollmentData": { ... }
}
```

### Exam Management Platform

Integrate with exam platforms for assessment management:

- **Exam Scheduling** - Schedule exams for batches and students
- **Result Sync** - Automatically sync exam results
- **Performance Analytics** - Aggregate exam performance data
- **Automated Notifications** - Notify students of exam schedules

### ProLearn Platform Integration

Connect with ProLearn online learning platform:

- **Course Sync** - Synchronize course catalog from ProLearn
- **Enrollment Sync** - Automatic enrollment in ProLearn courses
- **Progress Tracking** - Monitor student progress in online courses
- **Completion Status** - Track course completion and certifications

## 🗄️ Database Schema

Flowline uses Drizzle ORM with the following core entities:

- **Students** - Student profiles and information
- **Teachers** - Teacher profiles and assignments
- **Courses** - Course definitions and configurations
- **Batches** - Batch information and scheduling
- **Enrollments** - Student-course-batch relationships
- **Dispatch Records** - Kit dispatch and shipping records
- **Integration Logs** - Audit trail for integrations

### Database Migrations

```bash
# Generate migration from schema changes
npm run db:generate

# Push schema changes directly
npm run db:push

# Run pending migrations
npm run db:migrate

# Open Drizzle Studio (database GUI)
npm run db:studio
```

## 🚀 Development Scripts

```bash
# Development server with Turbopack
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint

# Database operations
npm run db:generate    # Generate migrations
npm run db:push        # Push schema changes
npm run db:migrate     # Run migrations
npm run db:studio      # Open Drizzle Studio
```

## 📊 Key Workflows

### Student Enrollment Flow

1. Lead converts in TrackX CRM
2. Webhook triggers Flowline to create student record
3. Student is assigned to appropriate course and batch
4. Enrollment confirmed in ProLearn platform
5. Kit dispatch order created automatically
6. Student receives enrollment confirmation

### Batch Management Flow

1. Course administrator creates new batch
2. Batch schedule is configured
3. Students are assigned to batch
4. Teacher is assigned to batch
5. Classes are scheduled in calendar
6. Batch progress tracked in dashboard

### Kit Dispatch Flow

1. Student enrollment triggers kit dispatch order
2. Inventory checked for available kits
3. Shipping label generated
4. Kit dispatched via shipping service
5. Tracking information updated
6. Delivery confirmation received
7. Status updated in student record

## 🔒 Security

- **Authentication** - Secure user authentication and session management
- **Authorization** - Role-based access control (RBAC)
- **API Security** - API key authentication for integrations
- **Data Encryption** - Sensitive data encryption at rest
- **Webhook Validation** - Secure webhook signature verification
- **Environment Variables** - Never commit secrets to version control

## 📈 Monitoring & Analytics

- **Operational Dashboards** - Real-time operational metrics
- **Student Analytics** - Enrollment, progress, and completion rates
- **Dispatch Metrics** - Shipping and delivery performance
- **Integration Health** - Monitor integration status and sync health
- **System Performance** - Application performance monitoring

## 🚢 Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Import your repository in [Vercel](https://vercel.com)
3. Configure all environment variables in Vercel dashboard
4. Set up database connection (external PostgreSQL/MySQL)
5. Run database migrations after deployment
6. Configure webhook endpoints for integrations

### Environment Variables in Production

Ensure all environment variables are configured:

- Database connection strings
- Integration API keys and secrets
- Authentication secrets
- Shipping service credentials
- Webhook secrets for secure integrations

### Database Setup in Production

1. Set up production database (PostgreSQL/MySQL)
2. Run migrations:
   ```bash
   npm run db:migrate
   ```
3. Verify schema and data integrity

## 📚 Documentation

Additional documentation available:

- **[ARCHITECTURE_DIAGRAM.md](./ARCHITECTURE_DIAGRAM.md)** - System architecture and design
- **[PHONE_NORMALIZATION.md](./PHONE_NORMALIZATION.md)** - Phone number handling
- **[PHONE_SYSTEM_SUMMARY.md](./PHONE_SYSTEM_SUMMARY.md)** - Phone system overview
- **[QUICK_START_PHONE.md](./QUICK_START_PHONE.md)** - Phone quick start guide
- **[MIGRATION_CHECKLIST.md](./MIGRATION_CHECKLIST.md)** - Migration checklist

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is private and proprietary.

## 👥 Maintained by

WydexMedia

---

Built with ❤️ for EdTech operations management."# flowline" 
"# flowlinenew" 
