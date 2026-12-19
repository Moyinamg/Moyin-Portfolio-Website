# Personal Portfolio Website - Design Guidelines

## Phase 3.7 — Closed and approved

The portfolio owner tested the hosted preview and approved [2683dc4](https://github.com/Moyinamg/Moyin-Portfolio-Website/commit/2683dc4d63cda4f0d29fb859283a6001f792e3ea) on `moyin-universe` as the music system baseline.

Preserve all functionality and design decisions from this commit in future phases. Change the music system only when the owner explicitly requests it.

- Keep the compact Music | Settings dock, original navigation, cinematic introduction and full-height portfolio layout.
- Use Listen While Browsing by default for YouTube unless a visitor saved a mode. Preserve optional Footer mode with off-screen pausing, four floating positions, opt-in preference storage and one persistent iframe across modes.
- Preserve the existing music providers, discovery, playback controls, queues, favorites, history, visitor settings and Originals.

Maintain the $0 budget. Keep work on `moyin-universe` and leave `main`, production and deployment protection untouched.

## Design Approach

**Selected Framework:** Reference-Based Design inspired by modern portfolio leaders (Linear's typography precision, Awwwards-winning portfolios' creative layouts, Dribbble's visual hierarchy)

**Core Principle:** Create a distinctive, personality-driven portfolio that immediately communicates professionalism and creativity through bold typography, strategic whitespace, and dynamic content presentation.

## Typography System

**Primary Font:** Inter or DM Sans (Google Fonts) - clean, contemporary sans-serif
**Accent Font:** Space Grotesk or Outfit - for headlines and visual impact

**Hierarchy:**
- Hero headline: 4xl to 6xl (72-96px desktop), bold weight
- Section headers: 3xl to 4xl (48-60px), semibold
- Project titles: 2xl to 3xl (36-48px), medium
- Body text: base to lg (16-18px), normal weight
- Captions/labels: sm to base (14-16px), medium weight

## Layout & Spacing System

**Tailwind Units:** Standardize on 4, 6, 8, 12, 16, 20, 24 for consistent rhythm

**Section Padding:**
- Desktop: py-24 to py-32
- Mobile: py-12 to py-16

**Container Strategy:**
- Full-width hero with max-w-7xl inner content
- Content sections: max-w-6xl
- Text-heavy sections: max-w-4xl for readability

**Grid System:**
- Projects: 2-column grid (md:grid-cols-2) with large card style
- Skills: 3-4 column grid (md:grid-cols-3 lg:grid-cols-4) for technology badges
- Single column on mobile throughout

## Component Library

### Hero Section
Full-viewport height (min-h-screen) with striking visual presence:
- Large background image (abstract, professional workspace, or creative visual)
- Overlay gradient for text readability
- Centered content with generous padding
- Large, bold name/headline (text-6xl)
- Concise tagline (text-xl to text-2xl)
- Primary CTA button with blurred background (backdrop-blur-md, bg-white/20 treatment)
- Smooth scroll indicator at bottom

### Navigation
Sticky header with backdrop blur effect:
- Logo/name on left
- Navigation links on right (About, Projects, Skills, Contact)
- Hamburger menu for mobile
- Smooth scroll behavior to sections

### About Section
Asymmetric two-column layout (avoid centering):
- Left: Professional photo (rounded or geometric shape, not generic circle)
- Right: Bio content with varied text sizes
- Pull quotes or highlights in larger text
- Stats or achievements in grid format (3 columns: "X+ Projects", "Y Years Experience", etc.)

### Projects Showcase
Hero project featured prominently first:
- Large image with minimal text overlay
- Project title, brief description, tech stack
- Hover reveals more details or "View Project" link

Grid of additional projects:
- 2-column layout with substantial cards
- Project thumbnail/preview image
- Title, tech stack tags, brief description
- Clear visual hierarchy between featured and regular projects
- Filter/category tags if multiple project types

### Skills Section
Visual presentation avoiding boring lists:
- Technology logos in organized grid
- Group by category (Frontend, Backend, Tools, etc.) with section labels
- Each skill card with icon/logo + name
- Subtle hover interactions (slight scale or border highlight)

### Contact Section
Two-column layout:
- Left: Contact form (Name, Email, Message fields with proper spacing)
- Right: Contact information, social links (GitHub, LinkedIn, Twitter, etc.)
- Form inputs with generous padding (p-4), clear labels
- Large, prominent submit button
- Alternative contact methods (email link, location if relevant)

### Footer
Comprehensive, not sparse:
- Quick navigation links
- Social media icons
- Copyright notice
- "Back to top" link
- Built with [technologies] credit

## Multi-Column Strategy

**Use multi-columns for:**
- Projects grid: 2 columns desktop (1 on mobile)
- Skills/technologies: 3-4 columns desktop (2 on tablet, 1 on mobile)
- About stats/achievements: 3 columns
- Contact section: 2 columns (form + info)

**Keep single column for:**
- Hero content
- About bio text
- Project descriptions

## Image Strategy

**Images Required:**

1. **Hero Background:** Large, high-quality abstract or professional image
   - Full viewport width and height
   - Subtle gradient overlay for text legibility
   - Professional workspace, creative abstract, or minimalist geometric

2. **About Section Photo:** Professional headshot or creative portrait
   - Medium size (400-600px width)
   - Non-circular crop (rounded rectangle or geometric)

3. **Project Thumbnails:** 4-6 project preview images
   - Minimum 800px width for quality
   - Consistent aspect ratio (16:9 or 4:3)
   - Mockups, screenshots, or hero shots of work

4. **Technology Logos:** Icons for skills section
   - Use icon library (Font Awesome, Heroicons) or official tech logos
   - Consistent sizing across all icons

## Interactions & Animations

**Minimal, purposeful animations only:**
- Smooth scroll behavior between sections
- Subtle fade-in on scroll for section reveals
- Hover state on project cards (slight scale: scale-105)
- Button hover with subtle transitions
- NO complex scroll-triggered animations
- NO parallax effects

## Accessibility

- Semantic HTML structure (header, nav, main, section, footer)
- Proper heading hierarchy (h1 → h2 → h3)
- Alt text for all images
- Form labels properly associated with inputs
- Focus states on interactive elements
- Sufficient contrast ratios throughout

## Responsive Breakpoints

- Mobile-first approach
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)
- Stack all columns to single column on mobile
- Reduce typography scale by 25-30% on mobile
- Maintain generous spacing even on small screens

**Total Sections:** Hero, About (with stats), Projects (featured + grid), Skills, Contact, Footer = 6 comprehensive sections creating a complete, professional portfolio experience.