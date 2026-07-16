# Managefy Modernization & Performance Standards

This skill enforces enterprise-grade Next.js best practices, performance optimization, and clean code architecture. As we are building a large-scale project management system (comparable to ClickUp), every refactored page must adhere to these industry standards.

## 1. Next.js App Router Architecture
- **Server Components by Default**: All components must be React Server Components (RSC) by default to minimize the JavaScript bundle size shipped to the browser.
- **Strategic Client Boundaries**: Only add the `'use client'` directive to components that explicitly require interactivity (e.g., `onClick`, `useState`, `useEffect`, or browser APIs). Push the `'use client'` boundary as far down the component tree as possible.
- **Data Fetching & Caching**: Leverage Next.js 15 native fetch caching and deduplication. Avoid fetching data on the client unless necessary for real-time updates.

## 2. Performance & Web Vitals (LCP, CLS, INP)
- **Suspense & Streaming**: Wrap heavy data-fetching components in `<Suspense>` boundaries with skeleton loaders. This prevents blocking the UI and provides immediate visual feedback.
- **Lazy Loading**: Use `next/dynamic` to lazy load heavy client-side components (like charts, rich-text editors, or complex modals) that are not immediately visible.
- **Image & Font Optimization**: Always use `next/image` for image assets to ensure correct sizing and format (WebP/AVIF). Use `next/font` to prevent Cumulative Layout Shift (CLS) from custom fonts.

## 3. Clean Code & Component Structure
- **Single Responsibility Principle (SRP)**: Keep components small, focused, and reusable. If a component exceeds 150-200 lines, extract its sub-sections into smaller child components.
- **Avoid JSX Pyramids**: Prevent deep nesting in JSX. Extract deeply nested conditional renders into separate render functions or child components.
- **State Management**: Keep state local whenever possible. For global state (e.g., using Zustand), only subscribe to the specific slices of state the component needs to prevent unnecessary re-renders.
- **Zero Dead Code**: Clean up unused imports, legacy commented-out code, and `console.log` statements during the refactor.

## 4. UI/UX Interaction Standards
- **Optimistic UI**: When users perform actions (like updating a task status or creating a project), update the UI optimistically before the server responds to make the app feel blazingly fast.
- **Graceful Error Handling**: Every complex view must have an `error.jsx` boundary to catch runtime errors gracefully without crashing the entire application.

## Workflow Execution
Whenever refactoring a page:
1. Assess what can be rendered on the server vs. client.
2. Strip out inefficient logic and replace it with modern Next.js/React patterns.
3. Implement Suspense boundaries with skeleton UI.
4. Review the refactored code for strict SRP adherence and readability.
