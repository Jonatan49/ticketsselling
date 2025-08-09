# ANIMALS GROUP - Event Ticketing Platform

## Overview
This project is a comprehensive Hebrew RTL event ticketing platform for ANIMALS GROUP, tailored for Israeli youth (ages 15-17). It provides seamless event discovery, ticket purchasing, and entrance management, aiming to be a leading solution in the youth event market.

## User Preferences
Preferred communication style: Simple, everyday language.
Technical review approach: Detailed analysis with focus on implementation gaps, security considerations, and operational completeness.
Security Priority: Critical security vulnerabilities must be fixed immediately upon identification.

## System Architecture

### Core Features
- **Event Management**: Creation, display, and management of youth events.
- **Ticket System**: Purchase, QR code generation, and management of tickets.
- **Role-Based Access**: Supports Admin, Representative, and Buyer roles with distinct dashboards.
- **RTL Interface**: Full Hebrew language support and mobile-first responsive design.
- **Multi-Step Purchase**: A 4-step guided purchase flow.
- **Admin Event Management**: Table-based UI for event editing, sales analytics, assignment management, and custom form field creation.
- **Unified Field Management**: Dynamic form system with unified API for system and custom fields.
- **Multi-Manager Support**: Complete support for multiple managers with isolated dashboards, separate event assignments, and independent KPI tracking.
- **Multi-Rep Support**: Unlimited sales representatives with individual tracking, personal referral links, and hierarchical management under assigned managers.
- **Enhanced Referral Code System**: Production-ready system with multi-layer validation, automatic backup sessions, and comprehensive error handling.
- **Dual OTP Integration**: Complete 2FA system (SMS OTP or Email OTP) with ANIMALS GROUP branding.
- **First-Login Experience**: New users bypass 2FA on first login, redirecting to security setup.
- **Rep Management Backend & Frontend**: Complete API infrastructure and UI for manager-rep interactions.
- **Google Maps Integration**: For event location management, with autocomplete restricted to Israel.
- **Buyer Dashboard**: Complete buyer role dashboard with ticket management, account overview, and security settings.
- **Automatic Scan Permissions System**: Grants scan permissions to managers and reps based on assignments.
- **Role Synchronization System**: Validates user roles for critical admin operations.
- **Secret Links System**: Complete implementation of secret access codes for special pricing.
- **Manual Approval System**: Supports manual approval workflow with credit card pre-authorization holds.
- **Smart Abandoned Cart Auto-Cleanup System**: Intelligent customer behavior-based cleanup of abandoned carts.
- **Comprehensive Crash Prevention System**: Military-grade crash prevention with enhanced global error handlers, process-level error handlers, database resilience, continuous monitoring, and correlation ID tracking.

### Technical Implementation
- **Frontend**: React 18 with TypeScript, Tailwind CSS (RTL configured) using Radix UI and shadcn/ui, Wouter for routing, and TanStack Query for server state.
- **Backend**: Express.js with TypeScript, RESTful API endpoints.
- **Database**: PostgreSQL with Drizzle ORM, featuring a type-safe relational schema.
- **Payment Processing**: Modular design for various payment gateways with specific integration for HYP, including refund integration and automatic refunds for manual approval rejections.
- **Logging**: Structured logging using Winston.
- **Security Hardening**: CORS protection, Helmet.js, payload limits, DDoS protection, role-based rate limiting, bcrypt password encryption, JWT token authentication, server-side XSS sanitization, SecureStorage utility, and Redis Token Blacklist System for token invalidation.
- **Performance Optimization**: Strategic indexing, query analysis, database connection pooling, and stress-tested concurrent purchase handling.
- **Error Handling**: Multi-layered error handling with React ErrorBoundary, Express middleware, Hebrew user messages, correlation ID tracking, and auto-healing.
- **Persistent User Session Management**: Maintains user authentication state on homepage with dynamic header elements.
- **Complete Two-Factor Authentication (2FA) System**: Dual OTP system supporting SMS OTP and Email OTP with secure recovery codes and PostgreSQL persistence for recovery codes.
- **Automated Email Confirmation System**: Sends personalized ticket confirmation emails immediately after successful purchase.
- **Event Image Display System**: Full support for event images with static file serving.
- **Comprehensive Testing Framework**: Production-ready testing suite covering load, security, email reliability, referral system, and integration testing.
- **Email/SMS Notification Recovery**: Comprehensive fallback systems including manual email/SMS recovery APIs and automated diagnostics.
- **Database Integrity**: Foreign key constraint fixes for event deletion.
- **UI/UX Decisions**: Enhanced hash navigation and smooth scrolling, separate page architecture for main sections.

## External Dependencies

### UI and Styling
- **Radix UI**: Accessible component primitives.
- **Tailwind CSS**: Utility-first CSS framework.
- **Lucide React**: Icon library.
- **Class Variance Authority**: Component variant management.

### Development Tools
- **Vite**: Fast development server and build tool.
- **TypeScript**: For type safety.
- **ESLint/Prettier**: For code quality and formatting.
- **TanStack Query**: For server state management.

### Database
- **Drizzle ORM**: Type-safe database toolkit.
- **PostgreSQL**: Production database.
- **@neondatabase/serverless**: For serverless PostgreSQL connections.

### Third-Party Services
- **Google Maps Places API**: For location search and mapping functionalities.
- **Gmail SMTP Integration**: Configured for secure email delivery.
- **HYP Payment Gateway**: Integrated for payment processing.
- **019sms.co.il**: For SMS OTP authentication and SMS ticket notifications.