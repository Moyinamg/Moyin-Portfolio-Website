# MoyinAMG's Portfolio Website

## Overview
A modern, professional personal portfolio website for MoyinAMG, a high school student passionate about technology, robotics, and programming. Built with React, TypeScript, Tailwind CSS, and Express.js. Features a stunning single-page design with smooth scrolling navigation, showcasing projects, skills, and a fully functional contact form.

## Current State
✅ **Fully Functional MVP** - All features implemented and tested
- Beautiful, responsive design following professional design guidelines
- Smooth scrolling single-page experience
- Working contact form with backend API integration
- All sections complete: Hero, About, Projects, Skills, Contact, Footer

## Project Architecture

### Frontend
- **Framework**: React with TypeScript
- **Styling**: Tailwind CSS with custom design tokens
- **UI Components**: Shadcn/ui components (Button, Card, Badge, Form, Input, Textarea)
- **Form Management**: React Hook Form with Zod validation
- **State Management**: TanStack Query for API requests
- **Routing**: Wouter (single-page with smooth scroll navigation)

### Backend
- **Server**: Express.js with TypeScript
- **Storage**: In-memory storage (MemStorage)
- **Validation**: Zod schemas for request validation
- **API Endpoints**:
  - POST /api/contact - Submit contact form
  - GET /api/contact - Retrieve contact submissions

### Design System
- **Typography**: Inter (sans-serif), Space Grotesk (display headings)
- **Color Scheme**: Warm cream and deep ink navy foundations with electric aqua, sunny yellow, tangerine, and watermelon accents
- **Components**: Following universal design guidelines with proper spacing, hover states, and accessibility
- **Responsive**: Mobile-first approach with breakpoints at sm, md, lg, xl

## Key Sections

### 1. Hero Section
- Full-viewport height with gradient background image
- Large, bold typography for name and tagline
- Two prominent CTA buttons with backdrop blur effect
- Smooth scroll indicator

### 2. About Section  
- Two-column layout with professional photo and bio
- Three achievement stats: 10+ Projects Built, 2+ Years Coding, 8 Technologies Learned
- Bio highlighting student journey in technology
- Responsive grid layout

### 3. Projects Showcase
- Featured project: Social Media Hub App (Bowie State University) - consolidates multiple social platforms
- Additional projects: 
  - Ada's Journey (Girls Who Code) - choose-your-own-adventure game about Nigerian girl pursuing CS
  - MoyinED - educational platform/business website for academic learning
- Grid layout (2-column on desktop)
- Each project includes image, title, description, and tech stack tags
- "View Project" buttons for external links

### 4. Skills Section
- Grid of 6 technology cards: Swift, Scratch, HTML, CSS, JavaScript, Python
- Four category cards showing expertise areas: Web Development, App Design, Robotics, Tech Education
- Icons from lucide-react and react-icons/si

### 5. Contact Section
- Two-column layout: form + contact information
- Validated contact form with:
  - Name (min 2 characters)
  - Email (valid email format)
  - Message (min 10 characters)
- Loading and error states with toast notifications
- Social media links (GitHub, LinkedIn, Email)

### 6. Footer
- Navigation links to all sections
- Social media links
- Copyright and tech stack information

## Assets
Images used in the portfolio:
- Hero background: `attached_assets/generated_images/Hero_background_gradient_abstract_e6763d16.png`
- Profile photo: `attached_assets/background-replacer-result_1762023326229.png` (actual photo)
- Social Media Hub App: `attached_assets/image_1762024913949.png` (actual screenshot)
- Ada's Journey: `attached_assets/image_1762024800682.png` (actual screenshot - "Spark of Hope" level)
- MoyinED: `attached_assets/image_1762024547339.png` (actual screenshot)

## Recent Changes
- **November 1, 2025**: Real Content Integration
  - Added actual profile photo (background-replacer-result_1762023326229.png)
  - Updated bio with personal story emphasizing passion for tech and helping others
  - Integrated three real projects:
    - Social Media Hub App (Bowie State University)
    - Ada's Journey game (Girls Who Code Summer Immersion Program)
    - MoyinED educational platform
  - Updated skills to actual tech stack: Swift, Scratch, HTML, CSS, JavaScript, Python
  - Changed category cards to: Web Development, App Design, Robotics, Tech Education

- **November 1, 2025**: Personalization Update
  - Customized portfolio for MoyinAMG
  - Updated hero section with student identity
  - Tailored bio to reflect high school student journey in technology
  - Modified stats to reflect student achievements (Projects Built, Years Coding, Technologies Learned)
  - Updated projects to showcase robotics, school apps, and tech innovation
  - Changed availability section to focus on internships and mentorship opportunities

- **November 1, 2025**: Initial implementation
  - Created complete schema with contact form submission types
  - Built all frontend components with exceptional design quality
  - Implemented backend API for contact form
  - Added proper validation, loading states, and error handling
  - Fixed data-testid attributes for testing
  - Removed custom hover states to rely on built-in shadcn interactions
  - Completed end-to-end testing with successful results

## About MoyinAMG
- **Name**: MoyinAMG
- **Status**: High school student
- **Interests**: Technology, robotics, programming, and innovation
- **Focus**: Sharpening technical skills and building impactful projects
- **Philosophy**: Hands-on learning, creative problem-solving, and using technology for positive impact
- **Tech Stack**: Swift, Scratch, HTML, CSS, JavaScript, Python
- **Key Projects**:
  1. Social Media Hub App (Bowie State University) - consolidates multiple social platforms
  2. Ada's Journey (Girls Who Code) - choose-your-own-adventure game about Nigerian girl pursuing CS
  3. MoyinED - educational platform/business website for academic learning

## User Preferences
- Clean, modern design with professional aesthetic
- Single-page layout with smooth scrolling navigation
- Expressive aqua, yellow, tangerine, cream, navy, and watermelon visual system
- Use plainspoken, human, build-focused section labels instead of generic portfolio language
- Prefer playful alternatives such as “Currently accepting plot twists” over “Open to Opportunities”
- Responsive design that works on all devices
- Focus on visual quality and user experience
- Content reflects a high school student's journey in technology

## Technical Decisions

### Why In-Memory Storage?
Using MemStorage for contact form submissions as this is a personal portfolio website. Contact submissions are stored in memory during development. For production, consider migrating to PostgreSQL using the existing schema.

### Design Guidelines
The project follows comprehensive design guidelines in `design_guidelines.md`:
- Modern portfolio design inspired by industry leaders
- Careful attention to typography hierarchy
- Consistent spacing system (4, 6, 8, 12, 16, 20, 24)
- Proper use of shadcn components without custom hover overrides
- Accessible color contrast ratios
- Mobile-first responsive approach

### Form Validation Strategy
Two-layer validation approach:
1. Client-side: React Hook Form with Zod resolver for immediate feedback
2. Server-side: Zod schema validation in API endpoint for security

## Running the Project
```bash
npm run dev
```
This starts both the Express backend and Vite frontend on port 5000.

## Future Enhancements
- Add blog functionality with post creation and management
- Implement project filtering by technology or category
- Add testimonials or recommendations section
- Create downloadable resume/CV feature
- Integrate contact form with email service (SendGrid, Mailgun)
- Migrate from in-memory storage to PostgreSQL for production
- Add dark mode toggle (design system already supports it)
- Implement analytics tracking

## Testing
Comprehensive end-to-end tests verify:
- Navigation and smooth scrolling between sections
- Hero section display and CTA buttons
- About section with stats cards
- Projects showcase with featured and grid layouts
- Skills grid with technology icons
- Contact form validation and submission (both valid and invalid cases)
- Footer navigation and social links

All tests passing with successful contact form submission to backend API.
