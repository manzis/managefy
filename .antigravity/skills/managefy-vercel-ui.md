# Managefy Vercel UI Design System Skill

This skill enforces the use of the Vercel-inspired design system defined in `design/vercel/` whenever we are building, refactoring, or updating UI components across all pages in the Managefy project.

## Core Rules

1. **Strict Token Usage**: 
   - ALWAYS use the CSS variables defined in `design/vercel/tokens.css` (e.g., `var(--ds-gray-100)`, `var(--ds-shadow-card)`).
   - Do NOT use hardcoded colors or generic Tailwind colors unless they are mapped to these design tokens in `tailwind.config.js`.
2. **Design Reference**: 
   - Refer to `design/vercel/DESIGN.md`, `preview.html`, and `preview-dark.html` for component structure, padding, border radius, and typography rules.
   - Match the exact look and feel of the Vercel UI: clean, minimalist, high contrast, with subtle borders (`--ds-shadow-ring`) and sleek shadows (`--ds-shadow-card`).
3. **Typography**: 
   - Use `Geist` or standard system sans-serif (`var(--ds-font-sans)`). 
   - Ensure high legibility with appropriate contrast between text colors (e.g., `--ds-black` for primary text in light mode, `--ds-gray-500` for secondary).
4. **Dark Mode Consistency**: 
   - The UI MUST support both light and dark modes flawlessly. Rely entirely on the `:root` and `.dark` variables defined in `tokens.css`. 
5. **Component Standards**:
   - **Buttons**: Rounded corners (`var(--ds-radius-button)`), distinct hover states, and clear focus rings (`--ds-focus-blue`).
   - **Cards**: Subtle borders (`--ds-shadow-ring-light`), soft shadows (`--ds-shadow-card`), and generous padding.
   - **Inputs**: Consistent heights, borders matching `--ds-gray-100` (or ring), and clear active/focus states.

## Workflow Execution

Whenever asked to "refactor UI", "apply design", or "create a new page":
- **Step 1**: Import or ensure the global `tokens.css` is active.
- **Step 2**: If using Tailwind, configure `tailwind.config.js` to extend these precise CSS variables.
- **Step 3**: Strip away old inline styles or conflicting utility classes.
- **Step 4**: Apply the layout and styling rules strictly matching the Vercel aesthetic. Ensure responsiveness and fluid animations (e.g., using Framer Motion where appropriate for micro-interactions).
