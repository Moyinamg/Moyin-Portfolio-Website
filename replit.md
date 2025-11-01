# Portfolio Website - Project Documentation

## Overview

This is a modern, personality-driven portfolio website built as a full-stack web application. The project showcases creative work, professional experience, and technical skills through an elegant, responsive interface. The application features a contact form system that stores submissions for review, allowing visitors to reach out directly through the website.

The portfolio follows a distinctive design approach inspired by modern portfolio leaders, emphasizing bold typography, strategic whitespace, and dynamic content presentation. It's built to immediately communicate professionalism and creativity through visual hierarchy and interactive elements.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18+ with TypeScript for type-safe component development
- Vite as the build tool and development server, providing fast HMR (Hot Module Replacement)
- Wouter for lightweight client-side routing (replaces React Router)
- Single-page application (SPA) architecture with client-side navigation

**UI Component System**
- Shadcn/ui component library built on Radix UI primitives
- Components follow the "New York" style variant
- Tailwind CSS for utility-first styling with custom design tokens
- Component path aliases configured (`@/components`, `@/lib`, `@/hooks`)

**State Management & Data Fetching**
- TanStack Query (React Query) v5 for server state management
- React Hook Form with Zod validation for form handling
- Custom query client with configured defaults (no refetch on window focus, infinite stale time)

**Design System**
- Typography: Inter/DM Sans (primary), Space Grotesk/Outfit (accents) from Google Fonts
- Responsive grid layouts with Tailwind breakpoints (mobile-first approach)
- Custom spacing system using standardized Tailwind units (4, 6, 8, 12, 16, 20, 24)
- HSL-based color system with CSS custom properties for theming support
- Dark mode support via class-based theme switching

### Backend Architecture

**Server Framework**
- Express.js server with TypeScript
- ESM (ES Modules) throughout the codebase
- Custom middleware for request logging and JSON response capture
- Development/production mode configuration via NODE_ENV

**API Design**
- RESTful API endpoints under `/api` namespace
- Contact form submission endpoint (POST `/api/contact`)
- Contact submissions retrieval endpoint (GET `/api/contact`)
- Zod schema validation on all incoming requests with human-readable error messages
- Standardized error responses with status codes and descriptive messages

**Development Setup**
- Vite middleware integration in development mode for seamless full-stack development
- Server-side rendering preparation (though currently serving SPA)
- Static file serving for production builds
- Request/response logging with timestamp formatting

### Data Storage

**Database Strategy**
- Drizzle ORM for type-safe database operations
- PostgreSQL dialect configuration (via Neon serverless driver)
- Schema-first approach with Drizzle Zod integration for automatic validation schemas

**Database Schema**
- `users` table: Basic user authentication structure (id, username, password)
- `contact_submissions` table: Stores visitor contact form data (id, name, email, message, submittedAt)
- UUID primary keys generated via `gen_random_uuid()`
- Timestamp fields with automatic defaulting (`defaultNow()`)

**Storage Implementation**
- Interface-based storage layer (`IStorage`) for potential storage swapping
- In-memory storage implementation (`MemStorage`) for development/testing
- Sorted retrieval of contact submissions (newest first)
- Future-ready for PostgreSQL migration via Drizzle configuration

### Authentication & Authorization

**Current State**
- User schema exists but authentication not yet implemented
- Contact form submission is public (no authentication required)
- Session management infrastructure prepared via `connect-pg-simple`

**Planned Features**
- User authentication for admin access to contact submissions
- Protected routes for submission management

## External Dependencies

### Third-Party Services

**Neon Database**
- Serverless PostgreSQL provider configured via `@neondatabase/serverless`
- Connection managed through `DATABASE_URL` environment variable
- Drizzle migrations stored in `/migrations` directory

**Google Fonts**
- DM Sans font family (multiple weights and styles)
- Geist Mono for monospaced text
- Fira Code for code snippets
- Architects Daughter for decorative text
- Fonts preconnected for performance optimization

### Key NPM Packages

**UI & Interaction**
- Radix UI primitives (20+ component packages for accessible UI)
- `class-variance-authority` for component variant management
- `cmdk` for command palette functionality
- `embla-carousel-react` for carousel components
- `lucide-react` and `react-icons` for iconography

**Form Handling & Validation**
- `react-hook-form` for performant form state management
- `zod` for schema validation
- `@hookform/resolvers` for Zod integration
- `zod-validation-error` for user-friendly validation messages

**Data Management**
- `@tanstack/react-query` for async state management
- `drizzle-orm` for database operations
- `drizzle-zod` for schema-to-validation conversion
- `date-fns` for date manipulation

**Development Tools**
- `@replit/vite-plugin-runtime-error-modal` for development error overlay
- `@replit/vite-plugin-cartographer` for Replit integration
- `@replit/vite-plugin-dev-banner` for development environment indicator
- `tsx` for TypeScript execution in development

### Asset Management

**Images**
- Generated images stored in `/attached_assets/generated_images/`
- Hero background, profile photo, and project mockups
- Served via Vite alias (`@assets`)

### Build & Deployment

**Production Build**
- Vite builds frontend to `dist/public`
- esbuild bundles server to `dist/index.js`
- ESM format with external package bundling
- Node.js platform target for server bundle

**Environment Configuration**
- `DATABASE_URL` required for PostgreSQL connection
- `NODE_ENV` for development/production mode switching
- Session configuration for future authentication