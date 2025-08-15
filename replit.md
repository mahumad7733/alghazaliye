# BusGo - Bus Booking Platform

## Overview

BusGo is a modern bus booking platform designed for Yemen and Saudi Arabia markets. The application allows users to search for bus trips, select seats, and book tickets online. It features a bilingual interface (English/Arabic) with dual currency support (SAR/YER). The platform includes both customer-facing booking functionality and an administrative dashboard for managing companies, routes, trips, and bookings.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Updates (August 15, 2025)

✓ **Landing Page Implementation**: Created beautiful Arabic landing page that opens by default
✓ **Authentication Flow**: Fixed and tested complete login system with Replit OAuth
✓ **Database Setup**: Added test data (3 companies, 3 routes, 3 trips) and admin user
✓ **Error Resolution**: Fixed TypeScript compilation errors and port conflicts
✓ **API Testing**: Verified all endpoints (companies, routes, trips) are working correctly
✓ **Login System Fixes**: Resolved session configuration for development environment
✓ **Error Handling**: Added proper authentication error handling and user feedback
✓ **Full System Test**: Confirmed complete login flow and application functionality

## Current Status - FULLY OPERATIONAL ✅
- Application opens on landing page with prominent login button
- Authentication supports both Replit OAuth and simple admin login
- User successfully authenticated: btysmhmd55@gmail.com
- Simple admin login available: username: admin, password: admin
- Admin dashboard accessible after authentication
- All backend APIs functioning properly with real data
- Database populated with comprehensive test data (6 companies, 8 routes, 8 trips, 8 bookings, 10+ users)
- Customer signup page implemented with full bilingual support
- Complete booking platform ready for use

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing (lightweight alternative to React Router)
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and CSS variables
- **State Management**: TanStack React Query for server state, React Context for app-level state (language, currency)
- **Forms**: React Hook Form with Zod validation
- **Internationalization**: Custom i18n implementation supporting English and Arabic with RTL support

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API endpoints with proper HTTP status codes
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Validation**: Zod schemas shared between frontend and backend
- **Development**: Hot module replacement via Vite integration in development mode

### Data Storage
- **Database**: PostgreSQL configured via Drizzle ORM
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Schema Management**: Drizzle migrations with shared type definitions
- **Connection**: Connection pooling via @neondatabase/serverless driver

### Key Data Models
- **Companies**: Bus company information with logos and descriptions
- **Routes**: Multi-city routes with departure cities and single arrival city
- **Trips**: Scheduled trips with datetime, pricing in dual currencies, seat layouts
- **Bookings**: Passenger details, seat selections, payment information

### Authentication & Authorization
- Session-based authentication using express-session
- PostgreSQL session store via connect-pg-simple
- Role-based access for admin dashboard functionality

### Business Logic Features
- **Seat Management**: Dynamic bus layouts stored as JSON with real-time seat availability
- **Multi-currency Pricing**: Native support for both SAR and YER with real-time conversion
- **Search & Filtering**: Advanced trip search by departure/arrival cities and dates
- **Booking System**: Complete booking flow with passenger details and payment methods

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React, React DOM, TanStack React Query for data fetching
- **Backend**: Express.js, Node.js with TypeScript support via tsx
- **Database**: Drizzle ORM, Neon Database serverless driver, PostgreSQL session store

### UI & Styling
- **Component Library**: Comprehensive Radix UI primitives (@radix-ui/react-*)
- **Styling**: Tailwind CSS with PostCSS, class-variance-authority for component variants
- **Icons**: Lucide React icon library
- **Fonts**: Google Fonts (Inter, Tajawal for Arabic support)

### Development Tools
- **Build System**: Vite with React plugin and custom Replit integrations
- **Type Checking**: TypeScript with strict configuration
- **Code Quality**: ESBuild for production builds
- **Development**: Runtime error overlay and cartographer for Replit environment

### Validation & Forms
- **Schema Validation**: Zod for runtime type checking and API validation
- **Form Handling**: React Hook Form with Hookform resolvers for Zod integration
- **Data Transformation**: Drizzle-zod for automatic schema to Zod conversion

### Utilities
- **Date Handling**: date-fns for date manipulation and formatting
- **Class Management**: clsx and tailwind-merge for conditional CSS classes
- **Unique IDs**: nanoid for generating booking references and IDs
- **Caching**: memoizee for performance optimization