# Overview

Drizzle is an advanced security vulnerability scanner designed for mobile and desktop applications. The application provides comprehensive security analysis through static analysis, dynamic analysis, reverse engineering, and fuzzing capabilities. It features a modern React-based frontend with a clean dashboard interface for uploading applications, configuring scan types, and viewing detailed vulnerability reports with proof-of-concept demonstrations.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client-side application is built with React and TypeScript, utilizing a modern component-based architecture:

- **UI Framework**: React with TypeScript for type safety
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent design
- **State Management**: TanStack React Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Build Tool**: Vite for fast development and optimized production builds
- **Component Structure**: Modular components organized by feature (file upload, scan results, vulnerability display)

The frontend implements a dashboard-style interface with file upload capabilities, real-time scan progress tracking, and detailed vulnerability reporting with proof-of-concept viewers.

## Backend Architecture
The server follows a REST API architecture built on Node.js:

- **Framework**: Express.js with TypeScript
- **File Handling**: Multer for handling file uploads with size limits and type validation
- **Storage Layer**: In-memory storage implementation with interface-based design for future database integration
- **API Structure**: RESTful endpoints for scan management, file uploads, and vulnerability retrieval
- **Development**: Hot-reload development server with Vite integration

The backend supports multiple scan types (static, dynamic, reverse engineering, fuzzing) and manages the complete scan lifecycle from file upload to completion.

## Data Storage Solutions
Currently implements an in-memory storage system with plans for database integration:

- **Schema Definition**: Drizzle ORM schema definitions for PostgreSQL
- **Data Models**: Users, scans, and vulnerabilities with proper relationships
- **Storage Interface**: Abstract storage interface allowing for easy migration to persistent databases
- **Sample Data**: Pre-populated demonstration data for development and testing

The schema supports comprehensive vulnerability tracking including CWE IDs, CVSS scores, proof-of-concept scripts, and location information.

## Authentication and Authorization
The application is prepared for authentication with user schema definitions, though the current implementation focuses on the core scanning functionality. The database schema includes user management tables for future authentication integration.

## File Processing Pipeline
Robust file handling system supporting multiple application formats:

- **Supported Formats**: APK, IPA, EXE, ZIP, JAR files
- **Upload Validation**: File type checking and size limits (100MB)
- **Scan Configuration**: User-selectable scan types with flexible combinations
- **Progress Tracking**: Real-time scan progress updates and status management

# External Dependencies

## UI and Styling Libraries
- **Radix UI**: Comprehensive component primitives for accessible UI elements
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **shadcn/ui**: Pre-built component library built on Radix UI and Tailwind
- **Lucide React**: Icon library for consistent iconography

## Database and ORM
- **Drizzle ORM**: Type-safe ORM for database interactions
- **Neon Database**: Serverless PostgreSQL database service
- **connect-pg-simple**: PostgreSQL session store for Express sessions

## Development and Build Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Type safety and enhanced development experience
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind CSS integration

## File Processing
- **Multer**: Node.js middleware for handling multipart/form-data file uploads
- **React Dropzone**: File drag-and-drop interface for the frontend

## State Management and API
- **TanStack React Query**: Server state management, caching, and synchronization
- **Wouter**: Lightweight routing library for React applications
- **date-fns**: Date manipulation and formatting utilities

## Utility Libraries
- **clsx**: Conditional CSS class name utility
- **class-variance-authority**: Type-safe variant API for component styling
- **zod**: Schema validation library for type-safe data validation
- **nanoid**: URL-safe unique string ID generator