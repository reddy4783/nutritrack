# NutriTrack Frontend

A modern, responsive Next.js application for nutrition tracking and meal planning, featuring AI-powered recommendations, comprehensive analytics, and an intuitive user interface.

## Features

- **Modern UI/UX**: Clean, responsive design with Tailwind CSS and Radix UI components
- **AI-Powered Dashboard**: Personalized nutrition insights and meal recommendations
- **Recipe Discovery**: Browse and search through extensive recipe database
- **Nutrition Analytics**: Comprehensive charts and visualizations for nutrition tracking
- **User Profile Management**: Detailed profile customization and goal setting
- **Ingredient Search**: Smart ingredient suggestions with nutritional information
- **Authentication**: Secure Firebase authentication with complete auth flow
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Internationalization**: Multi-language support with i18n
- **Accessibility**: WCAG compliant with screen reader support

## Technology Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI, shadcn/ui
- **Authentication**: Firebase Authentication
- **Database**: Firebase Firestore
- **Charts**: Recharts for data visualization
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **State Management**: React hooks and context
- **Form Handling**: React Hook Form with Zod validation

## Project Structure

\`\`\`
Frontend/
├── app/ # Next.js App Router pages
│ ├── analytics/ # Nutrition analytics dashboard
│ ├── auth/ # Authentication pages (login, signup, etc.)
│ ├── dashboard/ # Main dashboard
│ ├── ingredients/ # Ingredient search and management
│ ├── profile/ # User profile management
│ ├── recipes/ # Recipe browsing and details
│ ├── settings/ # Application settings
│ ├── globals.css # Global styles
│ ├── layout.tsx # Root layout component
│ └── page.tsx # Landing page
├── components/ # Reusable React components
│ ├── ui/ # Base UI components (buttons, cards, etc.)
│ ├── modals/ # Modal components
│ ├── animations/ # Animation components
│ └── [feature-components] # Feature-specific components
├── hooks/ # Custom React hooks
│ ├── use-auth.ts # Authentication hook
│ ├── use-debounce.ts # Debounce hook
│ ├── use-language.ts # Internationalization hook
│ └── use-mobile.ts # Mobile detection hook
├── lib/ # Utility libraries
│ ├── api.ts # API client functions
│ ├── firebase.ts # Firebase configuration
│ ├── i18n.ts # Internationalization setup
│ └── utils.ts # General utilities
├── public/ # Static assets
│ ├── animations/ # Lottie animations
│ └── [images] # Images and icons
├── styles/ # Additional stylesheets
└── types/ # TypeScript type definitions
\`\`\`

## Setup Instructions

### Prerequisites

- Node.js 18 or higher
- npm or yarn package manager
- Firebase project with Authentication and Firestore enabled
- Backend API running on port 8000

### Installation Steps

1. **Navigate to the Frontend directory**
   \`\`\`bash
   cd Frontend
   \`\`\`

2. **Install Node.js dependencies**
   \`\`\`bash
   npm install
   \`\`\`

3. **Configure environment variables**

   Create a `.env.local` file in the Frontend directory:
   \`\`\`bash

   # API Configuration

   NEXT_PUBLIC_API_URL=http://localhost:8000

   # Firebase Configuration

   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_domain
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_bucket
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   \`\`\`

4. **Start the development server**
   \`\`\`bash
   npm run dev
   \`\`\`

5. **Access the application**
   - **Frontend**: `http://localhost:3000`
   - **Backend API**: `http://localhost:8000`
   - **API Documentation**: `http://localhost:8000/docs`

## Available Scripts

\`\`\`bash

# Development

npm run dev # Start development server
npm run build # Build for production
npm run start # Start production server
npm run lint # Run ESLint
npm run type-check # Run TypeScript compiler check

# Testing

npm run test # Run tests
npm run test:watch # Run tests in watch mode
npm run test:coverage # Run tests with coverage

# Utilities

npm run format # Format code with Prettier
npm run analyze # Analyze bundle size
\`\`\`

## Key Features

### 1. Authentication System

- **Login/Signup**: Complete authentication flow with validation
- **Profile Completion**: Multi-step profile setup for new users
- **Password Recovery**: Forgot password functionality
- **Protected Routes**: Automatic redirection for authenticated/unauthenticated users

### 2. Dashboard

- **Nutrition Overview**: Daily nutrition summary with progress tracking
- **Meal Recommendations**: AI-powered personalized meal suggestions
- **Quick Actions**: Easy access to common tasks
- **Progress Charts**: Visual representation of nutrition goals

### 3. Recipe Management

- **Recipe Browser**: Explore recipes with filtering and search
- **Detailed Views**: Comprehensive recipe information with nutrition facts
- **Favorites**: Save and organize favorite recipes
- **Recommendations**: Personalized recipe suggestions

### 4. Analytics

- **Nutrition Charts**: Interactive charts for macro and micronutrients
- **Progress Tracking**: Historical data visualization
- **Goal Monitoring**: Track progress towards nutrition goals
- **Export Data**: Download nutrition data for external analysis

### 5. Profile Management

- **Personal Information**: Comprehensive profile customization
- **Dietary Preferences**: Set dietary restrictions and preferences
- **Fitness Goals**: Define and track fitness objectives
- **Settings**: Customize app behavior and preferences

## API Integration

The frontend communicates with the FastAPI backend through:

- **Authentication API**: User login, registration, and token management
- **User API**: Profile management and preferences
- **Recipe API**: Recipe data and recommendations
- **Nutrition API**: Nutritional analysis and tracking
- **ML API**: Machine learning predictions and recommendations

## Styling and Theming

### Tailwind CSS Configuration

- **Custom Colors**: Brand-specific color palette
- **Typography**: Optimized font scales and line heights
- **Spacing**: Consistent spacing system
- **Responsive Design**: Mobile-first approach with breakpoints

### Component Library

- **shadcn/ui**: High-quality, accessible components
- **Radix UI**: Unstyled, accessible primitives
- **Custom Components**: Application-specific components

## Performance Optimizations

- **Next.js App Router**: Optimized routing and rendering
- **Image Optimization**: Automatic image optimization with Next.js
- **Code Splitting**: Automatic code splitting for optimal loading
- **Caching**: Strategic caching for API responses
- **Lazy Loading**: Components and routes loaded on demand

## Accessibility

- **WCAG Compliance**: Follows Web Content Accessibility Guidelines
- **Keyboard Navigation**: Full keyboard accessibility
- **Screen Reader Support**: Proper ARIA labels and semantic HTML
- **Color Contrast**: Meets accessibility contrast requirements
- **Focus Management**: Proper focus handling throughout the application

## Internationalization

- **Multi-language Support**: English and additional languages
- **Dynamic Loading**: Language files loaded on demand
- **RTL Support**: Right-to-left language support
- **Date/Number Formatting**: Locale-specific formatting

## Development Guidelines

### Code Style

- **TypeScript**: Strict type checking enabled
- **ESLint**: Comprehensive linting rules
- **Prettier**: Consistent code formatting
- **Husky**: Pre-commit hooks for code quality

### Component Structure

\`\`\`typescript
// Component template
interface ComponentProps {
// Props definition
}

export function Component({ prop }: ComponentProps) {
// Component logic
return (
// JSX
);
}
\`\`\`

### API Client Usage

\`\`\`typescript
import { apiClient } from '@/lib/api';

// GET request
const data = await apiClient.get('/endpoint');

// POST request
const result = await apiClient.post('/endpoint', { data });
\`\`\`

## Troubleshooting

### Common Issues

1. **Build Errors**: Check TypeScript errors and dependencies
2. **Authentication Issues**: Verify Firebase configuration
3. **API Connection**: Ensure backend is running on correct port
4. **Styling Issues**: Check Tailwind CSS configuration
5. **Performance**: Use Next.js built-in performance tools

### Debug Mode

Enable debug mode by setting:
\`\`\`bash
DEBUG=true npm run dev
\`\`\`
