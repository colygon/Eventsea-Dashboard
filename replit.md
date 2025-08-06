# EventPilot - AI-Powered Event Management Platform

## Overview

EventPilot is a comprehensive AI-powered event management platform designed for developer conferences, hackathons, and community summits. The platform provides white-labeled event planning capabilities with features including event management, sponsor CRM, speaker coordination, email campaigns, and run-of-show planning. Built as a full-stack web application, it offers both administrative dashboards for event organizers and public-facing event pages for attendees.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with support for both authenticated and public routes
- **UI Framework**: Shadcn/ui components built on Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with custom design system variables and dark mode support
- **State Management**: TanStack React Query for server state management and caching
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Authentication**: Replit OAuth integration with session-based authentication
- **Session Storage**: PostgreSQL-backed session store using connect-pg-simple
- **API Design**: RESTful API with structured error handling and request/response logging

### Database Architecture
- **Database**: PostgreSQL with Neon serverless hosting
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema**: Relational schema with tables for users, events, sponsors, speakers, sessions, email campaigns, and attendees
- **Migrations**: Drizzle Kit for schema migrations and database management

### Authentication & Authorization
- **Provider**: Replit OpenID Connect (OIDC) for secure authentication
- **Session Management**: Express session middleware with PostgreSQL storage
- **Security**: HTTP-only cookies with secure flags for production environments
- **Route Protection**: Middleware-based authentication checks for protected routes

### Data Models
- **Users**: Profile management with OAuth integration
- **Events**: Comprehensive event data including status, capacity, and visibility settings
- **Sponsors**: Multi-tier sponsorship management with payment tracking
- **Speakers**: Speaker profiles with bio, social links, and session assignments
- **Sessions**: Schedule management with time slots and speaker assignments
- **Email Campaigns**: Segmented email management with campaign tracking
- **Attendees**: Registration and waitlist management

### Development & Deployment
- **Build System**: Vite for frontend bundling with React and TypeScript support
- **Server Building**: ESBuild for server-side code bundling
- **Development**: Hot module replacement and runtime error overlay for development experience
- **Environment**: Replit-specific integrations including development banner and cartographer

## External Dependencies

### Core Infrastructure
- **Database**: Neon PostgreSQL serverless database
- **Authentication**: Replit OAuth/OIDC service
- **File Storage**: Planned integration with cloud storage for event assets

### UI & Styling
- **Component Library**: Radix UI for accessible component primitives
- **Icons**: Lucide React for consistent iconography
- **Styling**: Tailwind CSS for utility-first styling approach

### Development Tools
- **Type Safety**: TypeScript with strict configuration
- **Code Quality**: ESLint and TypeScript compiler checks
- **Build Tools**: Vite for frontend, ESBuild for backend bundling

### Planned Integrations
- **Email Services**: Resend or SendGrid for email campaign delivery
- **Event Platforms**: Luma API for event synchronization and RSVP management
- **Document Management**: DocuSign API for sponsorship agreement e-signatures
- **Payment Processing**: Stripe API for sponsor payment tracking
- **Calendar Integration**: Google Calendar for schedule exports
- **Communication**: Telegram/Slack webhooks for status notifications
- **AI Services**: Content generation for email campaigns and event descriptions

### Development Environment
- **Platform**: Replit cloud development environment
- **Package Management**: npm with lockfile for dependency consistency
- **Runtime Monitoring**: Custom logging and error tracking middleware