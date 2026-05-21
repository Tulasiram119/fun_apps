# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v54.0.0/ before writing any code.

# Design System Rules

- ALWAYS use the custom black-and-white design token system defined in `theme/tokens.ts` for styling.
- DO NOT use ad-hoc colors or hardcoded colors.
- Use the `useTheme()` hook from `hooks/useTheme.ts` to access colors, spacing, typography, and radius tokens dynamically, ensuring full compatibility with both dark and light modes.

# Component Reuse Rules

- ALWAYS check `app/components/` for existing reusable components before creating new ones.
- Reuse components from `app/components/` across all screens/features where applicable.
- When a new UI pattern is needed by more than one screen, extract it into `app/components/` rather than duplicating it inline.
- Components in `app/components/` must be self-contained — they call `useTheme()` themselves and do NOT accept raw color/spacing/radius props.
