---
description: Guidelines for building, sharing, and utilizing consistent UI components (Modals, Action Menus, Dropdowns, Inputs, Buttons) using Tailwind CSS and the Vercel design system.
---

# Managefy Shared UI & Component System

This skill dictates how we approach UI development across the Managefy application to ensure maximum consistency, clean code, and perfect adherence to the Vercel design aesthetic (as defined in `design/vercel/DESIGN.md`).

## 🎯 Core Philosophy
1. **Never Repeat UI Code**: If an element (like a button, input field, or dropdown) appears in more than one place, it MUST be a shared component in `src/components/ui/`.
2. **Tailwind + Tokens**: Use Tailwind CSS utility classes perfectly mapped to the Vercel design tokens (e.g., `bg-ds-background-100`, `text-ds-gray-1000`).
3. **Dark Mode Native**: Every component must inherently support dark mode using Tailwind's `dark:` variant and the semantic color tokens.

## 🧱 Component Architecture

All shared components will reside in `src/components/ui/`.

### 1. Buttons (`Button.jsx`)
- **Variants**: `primary`, `secondary`, `danger`, `ghost`.
- **Sizes**: `sm`, `md`, `lg`.
- **States**: Hover, Focus (Ring), Disabled, Loading.
- **Implementation**: Use `framer-motion` for subtle tap scales (`whileTap={{ scale: 0.98 }}`).

### 2. Inputs (`Input.jsx`, `Textarea.jsx`)
- **Structure**: Label, Input wrapper (with icons), and validation error message.
- **Styling**: `border-ds-gray-200`, focus ring `focus:ring-ds-focus-blue`.

### 3. Modals (`Modal.jsx`)
- **Structure**: Overlay (`bg-black/50` or `ds-background-200` with opacity), Dialog box (`bg-ds-background-100`), Header, Body, Footer (Actions).
- **Animation**: Animate Presence with Framer Motion (fade in overlay, slide/scale up dialog).
- **Accessibility**: Close on outside click, escape key listener.

### 4. Dropdowns & Action Menus (`Dropdown.jsx`)
- **Usage**: 3-dot action menus, user profile menus, selection dropdowns.
- **Styling**: Floating card with `shadow-ds-card`, individual items with hover backgrounds (`hover:bg-ds-gray-100`).

## 🛠️ Workflow for New Pages

When creating or refactoring a page (e.g., the Login Page or Dashboard):
1. **Identify the Elements**: Look at the required UI (forms, buttons, lists).
2. **Check Shared UI**: Does a component exist in `src/components/ui/`? 
   - **YES**: Import and use it. Do NOT write custom CSS or inline Tailwind for standard elements.
   - **NO**: Create it in `src/components/ui/`, ensuring it's flexible and receives props like `className` for overriding specific layout needs.
3. **Assemble the Page**: Build the page layout using Tailwind layout utilities (`flex`, `grid`, `gap-4`, `p-6`) and slot in the shared components.

## 🎨 Global CSS & Theming
- The global stylesheet (`src/styles/globals.css`) contains the baseline Vercel CSS variables.
- Tailwind is configured to consume these variables, allowing us to write semantic classes like `bg-ds-background-100` instead of hardcoded hex values.
