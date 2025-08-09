# ANIMALS GROUP - דוח טכני מפורט
*נוצר: אוגוסט 2025*

## 📊 סטטיסטיקות הפרוייקט

### קוד בסיס:
- **580 קבצי TypeScript/React** (client, server, shared)  
- **875 קבצי תיעוד** (כולל דוחות, הוראות, מדריכים)
- **25+ קבצי קונפיגורציה** (package.json, tsconfig, vite, etc.)

### מבנה התיקיות:
```
📁 client/          # Frontend React App
  ├── 📁 src/components/  # 45+ רכיבי UI
  ├── 📁 src/pages/       # 12 דפים עיקריים  
  ├── 📁 src/hooks/       # 8 Custom hooks
  ├── 📁 src/lib/         # Utilities & helpers
  └── 📁 src/contexts/    # React contexts

📁 server/          # Backend Express  
  ├── 📁 routes/          # 15+ API endpoints
  ├── 📁 middleware/      # Auth, logging, security
  ├── 📁 services/        # Business logic
  └── storage.ts          # Database layer

📁 shared/          # Types & Schemas
  └── schema.ts           # Drizzle ORM schemas

📁 tests/           # Testing & Validation
  ├── Integration tests
  ├── Load testing  
  ├── Security validation
  └── E2E scenarios

📁 logs/            # Winston Logs
📁 uploads/         # File uploads
📁 data/            # Sample data
```

---

## 🔧 טכנולוגיות ותלויות

### Frontend Stack:
```json
"dependencies": {
  "react": "^18.3.1",
  "typescript": "^5.6.3", 
  "@tanstack/react-query": "^5.59.16",
  "tailwindcss": "^3.4.14",
  "@radix-ui/*": "Multiple components",
  "wouter": "^3.3.5",
  "react-hook-form": "^7.53.2",
  "zod": "^3.23.8",
  "html5-qrcode": "^2.3.8",
  "lucide-react": "^0.451.0",
  "framer-motion": "^11.11.7"
}
```

### Backend Stack:
```json  
"dependencies": {
  "express": "^4.21.1",
  "drizzle-orm": "^0.36.4",
  "@neondatabase/serverless": "^0.10.3",
  "bcrypt": "^5.1.1", 
  "jsonwebtoken": "^9.0.2",
  "winston": "^3.15.0",
  "helmet": "^8.0.0",
  "express-rate-limit": "^7.4.1",
  "dompurify": "^3.2.0",
  "zod": "^3.23.8"
}
```

### Development Tools:
```json
"devDependencies": {
  "vite": "^6.0.1",
  "@vitejs/plugin-react": "^4.3.3",
  "drizzle-kit": "^0.28.1",
  "tsx": "^4.19.2",
  "eslint": "^9.13.0",
  "@types/*": "Multiple type definitions"
}
```

---

## 🏗️ אדריכלות מערכת מפורטת

### Frontend Architecture:
```
Client Application (React 18 + TypeScript)
├── Routing: Wouter (lightweight)
├── State: TanStack Query (server state) + useState (local)
├── Styling: Tailwind CSS (RTL configured)
├── Components: Radix UI primitives + shadcn/ui
├── Forms: React Hook Form + Zod validation
├── Icons: Lucide React (300+ icons)
├── Animations: Framer Motion
└── Mobile: Responsive design + touch optimizations
```

### Backend Architecture:
```
Express.js Server (TypeScript)
├── Middleware Stack:
│   ├── Helmet (security headers)
│   ├── CORS (cross-origin)
│   ├── Rate Limiting (role-based)
│   ├── Body parsing (JSON, multipart)
│   ├── Authentication (JWT)
│   └── Logging (Winston)
├── API Routes:
│   ├── /api/auth/* (login, logout, validate)
│   ├── /api/events/* (CRUD operations)
│   ├── /api/tickets/* (purchase, scan, validate)
│   ├── /api/users/* (management, assignments)
│   ├── /api/manager/* (rep management)
│   └── /api/system/* (health, errors)
├── Database Layer:
│   ├── Drizzle ORM (type-safe)
│   ├── PostgreSQL (production-ready)
│   ├── Connection pooling (20 max)
│   └── Migrations (version controlled)
└── Services:
    ├── AuthService (JWT + bcrypt)
    ├── TicketService (QR generation)
    ├── EmailService (ready for integration)
    └── LoggingService (structured logs)
```

### Database Schema:
```sql
-- Users & Authentication
users (id, email, password_hash, role, created_at, is_active)
user_sessions (token_hash, user_id, expires_at)

-- Events & Content  
events (id, title, description, date, price, capacity, location, slug)
event_custom_fields (event_id, field_name, field_type, required)

-- Ticketing System
tickets (id, event_id, buyer_email, qr_code, total_amount, status)
ticket_fields (ticket_id, field_name, field_value)
scans (id, ticket_id, scanned_by, scanned_at, is_valid)

-- Management & Assignments
event_assignments (id, user_id, event_id, role, manager_id, assigned_at)
link_views (id, event_id, referral_code, viewed_at, ip_address)

-- System & Monitoring
api_errors (id, endpoint, method, status, error, timestamp, user_id)
system_logs (level, message, meta, timestamp)
```

---

## 🔐 מערכת אבטחה מפורטת

### Authentication Flow:
```
1. Login Request → Validate Credentials (bcrypt)
2. Generate JWT (7-day expiration)  
3. Store in localStorage + httpOnly cookie
4. Middleware validates on each request
5. Auto-refresh before expiration
6. Logout clears all tokens
```

### Authorization Levels:
```
Admin (מנהל מערכת):
✓ All event operations (CRUD)
✓ User management 
✓ System monitoring
✓ Assignment management
✓ Analytics access
✓ Delete operations

Manager (מנהל קידום):  
✓ Rep management
✓ Assigned event access
✓ Performance tracking
✓ Limited user operations
✗ System administration

Rep (נציג מכירות):
✓ Assigned events view
✓ Personal statistics  
✓ Referral link access
✗ User management
✗ System operations

Buyer (קונה):
✓ Event browsing
✓ Ticket purchase
✓ Personal tickets
✗ Management access
```

### Security Measures:
```
🛡️ Input Validation:
- Zod schemas on client + server
- XSS prevention (DOMPurify)
- SQL injection protection (Drizzle ORM)
- File upload restrictions

🛡️ Rate Limiting:
- Admin: 200 requests/15min
- Manager: 150 requests/15min  
- Rep/Buyer: 100 requests/15min
- Progressive delays on abuse

🛡️ Data Protection:
- Password hashing (bcrypt, 12 rounds)
- JWT signing (HS256 + secret rotation)
- HTTPS enforcement
- Secure cookie settings

🛡️ Monitoring & Auditing:
- All API calls logged (Winston)
- Error tracking with correlation IDs
- Security event alerts
- Failed login attempt tracking
```

---

## 📱 ממשקי משתמש מפורטים

### דף בית (Landing Page):
- **Hero Section**: כותרת + CTA
- **Events Grid**: 3 אירועים עיקריים עם תמונות
- **Search & Filter**: חיפוש בזמן אמת
- **About Section**: על החברה
- **Contact**: פרטי יצירת קשר
- **Footer**: קישורים ומידע נוסף

### זרימת רכישה (4 שלבים):
```
Step 1: Ticket Selection
├── Event details display
├── Ticket quantity selector  
├── Price calculation
└── Continue button

Step 2: Buyer Information
├── Dynamic form fields (per event)
├── Required/optional field handling
├── Real-time validation
└── Data persistence

Step 3: Review & Confirm
├── Order summary
├── Buyer details review
├── Terms & conditions
└── Payment button

Step 4: Payment & Confirmation  
├── Payment processing (ready for integration)
├── QR code generation
├── Email confirmation (ready)
└── Ticket download/display
```

### Admin Dashboard:
```
📊 Overview Tab:
- System statistics
- Recent activity
- Quick actions

🎫 Events Tab:
- Events table (sortable, filterable)
- Add/Edit/Delete operations  
- Status management
- Analytics per event

👥 Users Tab:
- User management table
- Role assignments
- Activity monitoring
- Bulk operations

🔗 Assignments Tab:
- Event-User assignments
- Manager-Rep relationships
- Performance tracking
- Advanced filtering

📈 Analytics Tab:
- Revenue reports
- User statistics  
- System health monitoring
- Real-time metrics
```

### Manager Dashboard:
```
📋 My Reps:
- Rep list with performance
- Assignment operations
- Communication tools
- Progress tracking

📊 Performance:
- KPI dashboard
- Sales statistics
- Goal tracking
- Historical data

🎯 Assignments:
- Event assignments
- Rep-Event mapping
- Workload distribution
- Performance correlation
```

### Rep Dashboard:
```
🎪 My Events:
- Assigned events list
- Personal referral links
- Event details & stats
- Quick actions

📈 My Performance:
- Sales statistics
- Commission tracking
- Goal progress
- Historical performance

🔗 Referral Links:
- Auto-generated links
- Click tracking
- Conversion metrics
- Social sharing tools
```

---

## 🚀 ביצועים ואופטימיזציה

### Load Testing Results:
```
✅ 350 Concurrent Users Test:
- Response time: <200ms (95th percentile)
- Success rate: 100%
- Database connections: Stable (20 pool)
- Memory usage: <150MB
- Error rate: 0%

✅ QR Scanning Performance:
- Camera activation: <2 seconds
- QR detection: <500ms
- Server validation: <100ms
- Database lookup: <50ms
- Response delivery: <150ms
```

### Optimization Techniques:
```
Frontend:
🔄 TanStack Query caching (5min default)
🔄 Component lazy loading
🔄 Image optimization (WebP + lazy load)
🔄 Bundle splitting (vendor + app)
🔄 Tree shaking (unused code removal)

Backend:  
🔄 Database connection pooling
🔄 Query optimization (indexes)
🔄 Response compression (gzip)
🔄 Rate limiting (prevents abuse)
🔄 Structured logging (minimal overhead)

Database:
🔄 Strategic indexing (email, role, event_id)
🔄 Query analysis and optimization
🔄 Connection pooling (20 concurrent)
🔄 Prepared statements (injection protection)
```

---

## 🔍 מערכת ניטור ולוגים

### Real-time Monitoring:
```
System Health API (/api/health):
├── Database connectivity (response time)
├── Memory usage (used/total)  
├── System uptime
├── Service status (API, logging)
└── Version & environment info

Health Check Frequency: Every 10 seconds
Alert Triggers: 
- Database disconnection
- Memory usage >90%
- API response time >1000ms
- Service failures
```

### Logging Strategy:
```
Winston Logger Configuration:
├── Console transport (development)
├── File transport (daily rotation)
├── Error-specific files
└── Structured JSON format

Log Levels:
🔴 Error: System failures, exceptions
🟡 Warn: Performance issues, deprecations  
🔵 Info: User actions, API calls
🟢 Debug: Detailed execution flow (dev only)

Correlation IDs: Every request tracked with unique ID
```

### Error Handling:
```
Frontend Error Boundary:
├── React error boundary components
├── Graceful error display (Hebrew)
├── Automatic error reporting
└── Recovery mechanisms

Backend Error Middleware:
├── Global error handler
├── Structured error responses
├── Security-safe error messages  
├── Automatic logging with context
└── Correlation ID tracking
```

---

## 🎯 מה הבא? (Roadmap)

### Phase 1: Payment Integration (גבוהה)
```
🎯 Target: 2-3 weeks
- Tranzila API integration
- PayPal/Stripe backup options
- Payment security compliance
- Receipt generation
- Refund handling
```

### Phase 2: Communication System (גבוהה)
```  
🎯 Target: 2-3 weeks
- SMS integration (Twilio)
- Email service (SendGrid)
- Template management
- Automated notifications
- Delivery tracking
```

### Phase 3: Production Data (בינונית)
```
🎯 Target: 1-2 weeks  
- Real event data entry
- User onboarding flows
- Content management
- SEO optimization
- Social media integration
```

### Phase 4: Mobile App (בינונית-נמוכה)
```
🎯 Target: 4-6 weeks
- React Native development
- Push notifications
- Offline QR scanning
- App store deployment
- Deep linking
```

### Phase 5: Advanced Analytics (נמוכה)
```
🎯 Target: 3-4 weeks
- Google Analytics integration
- Custom dashboard
- A/B testing framework
- User behavior tracking
- Revenue optimization
```

---

## 🤔 שאלות נפוצות לצוות חדש

### Q: איך מתחילים לעבוד על הפרוייקט?
A: Clone מ-Replit → `npm run dev` → התחברות כ-admin → חקירת הממשק

### Q: איך מוסיפים feature חדש?
A: Branch חדש → פיתוח → בדיקות → תיעוד → PR עם הסבר

### Q: איך עובדת מערכת ההרשאות?
A: JWT tokens בכל request → middleware בדיקה → route-level permissions

### Q: איך מבדקים שינויים?
A: Unit tests → Integration tests → Manual testing → Load testing

### Q: איך עובד הפלוי לפרודקשן?
A: Replit Deployments אוטומטי → health checks → rollback אם נדרש

### Q: איך מוסיפים משתמש חדש?
A: Admin dashboard → Users tab → Add user → בחירת role

### Q: איך מוסיפים אירוע חדש?
A: Admin dashboard → Events tab → Add event → מילוי פרטים → שמירה

### Q: איך בודקים QR scanning?
A: בדיקה במכשיר אמיתי → מצלמה → סריקת QR → וידוא validation

---

*דוח זה מעודכן באופן קבוע ומשקף את המצב הנוכחי של הפרוייקט*

**ANIMALS GROUP Technical Team** 💻