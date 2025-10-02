# FuckDB UI/UX Design Inconsistency Report

## Executive Summary

This comprehensive analysis identifies **critical design inconsistencies** across the FuckDB web application that undermine user experience, accessibility, and visual cohesion. The codebase exhibits a **hybrid approach** mixing Next.js default starter template patterns with custom shadcn/ui components and Tailwind CSS v4, resulting in fragmented design language, inconsistent spacing, mixed border-radius values, and accessibility gaps.

**Key Findings:**
- **57 distinct design inconsistencies** identified across 8 major categories
- **High-severity issues:** 12 items affecting accessibility and core usability
- **Medium-severity issues:** 28 items impacting visual consistency and user flow
- **Low-severity issues:** 17 items representing polish opportunities

The application currently spans 5 pages (Home, Login, Signup, Dashboard, Projects) with 10 shared UI components from the @fuckdb/ui package. Without immediate remediation, these inconsistencies will compound as the codebase grows.

## Key Highlights:
### Critical Issues (14 high-severity items):

- Broken Dialog component requiring global CSS hacks
- No dark mode despite tokens being defined
- Missing typography scale causing visual hierarchy chaos
- Hardcoded colors bypassing the theme system
- Major accessibility violations (WCAG non-compliant)
- Home page completely disconnected from app design

### Most Impactful Findings:

1. Three different border-radius systems used inconsistently
2. No loading states standardized (duplicated code everywhere)
3. Form component exists in TWO places (maintenance nightmare)
4. Keyboard navigation broken on Dashboard and Projects pages
5. Color-only indicators failing color-blind users

### Quick Wins (Low effort, high impact):

- Consolidate duplicate form components
- Standardize border-radius values
- Add skip navigation links
- Replace hardcoded colors with theme tokens
- Create LoadingSpinner component

The report includes file paths, line references, code examples, severity ratings, impact assessments, and effort estimates for every issue. It concludes with a phased remediation plan and enforcement mechanisms to prevent regression.
Bottom line: The codebase needs systematic refactoring before adding new features. The foundation is fragile, and technical debt is compounding.

**Bottom line**: The codebase needs systematic refactoring before adding new features. The foundation is fragile, and technical debt is compounding.

---

## Methodology

### Sources Analyzed via MCP
1. **Configuration Files:**
   - `apps/web/app/globals.css` - Design tokens and CSS variables
   - `apps/web/postcss.config.mjs` - Tailwind v4 PostCSS setup
   - `apps/web/components.json` - shadcn/ui configuration
   - `apps/web/package.json` - Dependencies and build system

2. **Page Components (5 total):**
   - `apps/web/app/page.tsx` - Landing/Home page
   - `apps/web/app/login/page.tsx` - Authentication
   - `apps/web/app/signup/page.tsx` - Registration
   - `apps/web/app/dashboard/page.tsx` - User dashboard
   - `apps/web/app/projects/page.tsx` - Project listing

3. **UI Components (10 from @fuckdb/ui):**
   - `packages/ui/src/button.tsx`
   - `packages/ui/src/card.tsx`
   - `packages/ui/src/input.tsx`
   - `packages/ui/src/tabs.tsx`
   - `packages/ui/src/dialog.tsx`
   - `packages/ui/src/textarea.tsx`
   - `packages/ui/src/label.tsx`
   - `packages/ui/src/form.tsx`
   - `apps/web/components/ui/form.tsx` (duplicate)

4. **Layout & Typography:**
   - `apps/web/app/layout.tsx` - Root layout with fonts
   - Font configuration: Geist Sans + Geist Mono via Google Fonts

### Traversal Process
- Full directory tree analysis of `/apps/web` and `/packages/ui`
- Line-by-line inspection of component implementations
- Cross-referencing Tailwind v4 CSS variables in `globals.css`
- Identification of ad-hoc class usage vs. token-based patterns
- Accessibility audit of semantic HTML, ARIA attributes, focus states

---

## Global System-Level Findings

### 1. Tailwind v4 Configuration Drift

**Issue:** The application uses **Tailwind CSS v4** with the new `@theme inline` directive in `globals.css`, but lacks a traditional `tailwind.config.js/ts` file. This creates ambiguity about which design tokens are canonical and makes it difficult to enforce consistent token usage across components.

**File:** `apps/web/app/projects/page.tsx` (lines 209-226)

**Empty State Messages:**

**No Projects (initial state):**
```tsx
<h3>No projects yet</h3>
<p>Get started by creating your first project. Click the "New project" button above.</p>
```

**No Search Results:**
```tsx
<h3>No projects found</h3>
<p>No projects match "{searchQuery}". Try searching for something else.</p>
```

**Dashboard "Getting Started":**
```tsx
<h4>Complete your profile</h4>
<p>Add more information to your profile to personalize your experience.</p>

<h4>Explore features</h4>
<p>Discover all the tools and features available in your dashboard.</p>
```

**Issues:**
- Tone varies: instructional ("Click the button") vs exploratory ("Discover tools")
- First empty state helpful, second empty state repetitive
- Dashboard cards show "0" with generic "Your activity data will appear here" → not actionable
- No consistent pattern for empty states (icon + heading + description + CTA)

**Impact:**
- **Severity:** Low
- **User Impact:** Inconsistent guidance, some empty states not helpful
- **Effort:** Low (establish empty state template)

---

### 43. Error Message Consistency

**Issue:** Error messages vary in tone and technical detail.

**Files:** Auth pages, Projects page, `lib/api.ts`

**Examples:**

**Auth Validation Errors (zod):**
- Email: "Please enter a valid email address"
- Password: "Password must be at least 6 characters"
- Password (signup): "Password must be at least 8 characters" + regex requirements
- Confirm password: "Passwords don't match"

**Auth API Errors:**
```tsx
form.setError('root', { message: 'Login failed. Please try again.' })
// or
form.setError('root', { message: error.message || 'An unexpected error occurred. Please try again.' })
```

**Projects API Errors:**
```tsx
setFormError(error.message || 'Failed to create project. Please try again.')
```

**Issues:**
- Mixing technical (regex) with friendly messages
- Generic fallbacks vary: "Login failed" vs "An unexpected error occurred" vs "Failed to create project"
- No error codes or tracking IDs for support
- Some errors say "Please try again", others don't
- API error messages from backend may be technical (not user-friendly)

**Impact:**
- **Severity:** Medium
- **User Impact:** Confusing error messages, inconsistent help
- **Effort:** Medium (standardize error message format, improve API error handling)

---

### 44. Button Labels and CTAs

**Issue:** Button text inconsistent in voice and action verbs.

**Files:** All pages

**Examples:**

**Auth Pages:**
- "Sign In" (title case)
- "Create Account" (title case)
- "Signing in..." (progressive)
- "Creating account..." (progressive)

**Dashboard:**
- "Sign Out" (title case)
- "View Projects" (title case)
- "Manage Settings" (title case)
- "Update Profile" (title case)
- "Take Tour" (title case)

**Projects:**
- "New project" (sentence case)
- "Create Project" (title case)
- "View Project" (title case)
- "Cancel" (single word)

**Issues:**
- Mixing title case ("Sign In") with sentence case ("New project")
- Progressive verbs inconsistent: "Signing in" vs "Creating" (should be "Creating account")
- Primary actions not distinct: "Create Project" looks same weight as "Cancel"
- No icon consistency: some buttons have icons, others don't

**Impact:**
- **Severity:** Low
- **User Impact:** Unprofessional, minor cognitive load
- **Effort:** Low (standardize button text style guide)

---

## File/Component-Level Findings

### 45. Home Page (page.tsx) Design Disconnect

**File:** `apps/web/app/page.tsx`

**Issues:**
1. **Complete style mismatch:** Next.js default starter template, not restyled
2. **Typography:** Uses `font-mono` extensively (lines 10-11) but nowhere else in app
3. **Border radius:** Aggressive `rounded-full` for buttons (lines 29, 45) conflicts with app's `rounded-md`/`rounded-lg` standard
4. **Colors:** Hardcoded `bg-black/[.05]`, `hover:bg-[#383838]`, `border-black/[.08]` not in theme
5. **Layout:** `grid grid-rows-[20px_1fr_20px]` unique pattern not used elsewhere
6. **Spacing:** `gap-[32px]`, `gap-[24px]` custom values not in theme
7. **Links:** External Vercel/Next.js links still present (lines 28-68)
8. **No navigation:** No way to get to login/dashboard from home page

**Severity:** High  
**Impact:** Home page looks like different application; confusing first impression  
**Effort:** Medium (redesign home page to match app aesthetic)

---

### 46. Dashboard Page (dashboard/page.tsx) Avatar Placeholder

**File:** `apps/web/app/dashboard/page.tsx` (line 102)

**Issue:**
```tsx
<div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center">
  <Home className="w-5 h-5 text-white" />
</div>
```

**Problems:**
- Home icon used as "logo" → confusing (Home = navigation concept)
- Should be actual logo or company initial
- Hardcoded `bg-gray-900` not theme color
- Size `w-8 h-8` inconsistent with Projects page avatar (`w-10 h-10`)

**Severity:** Low  
**Impact:** Branding inconsistency, confusing icon choice  
**Effort:** Low (use proper logo or remove)

---

### 47. Projects Page (projects/page.tsx) User Avatar

**File:** `apps/web/app/projects/page.tsx` (lines 162-165)

**Issue:**
```tsx
<div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
  <span className="text-white font-bold text-lg">U</span>
</div>
```

**Problems:**
- Hardcoded "U" for all users → should be dynamic initial from `getFirstName()`
- Gradient colors (`blue-600`, `purple-600`) not in theme
- Size `w-10 h-10` inconsistent with Dashboard (`w-8 h-8`)
- Border radius `rounded-xl` inconsistent with logo `rounded-lg`
- No fallback for users without names

**Severity:** Low  
**Impact:** Avatar not personalized, inconsistent sizing  
**Effort:** Low (make initial dynamic, standardize size)

---

### 48. Login Page (login/page.tsx) Icon Positioning

**File:** `apps/web/app/login/page.tsx` (lines 74-84, 99-109)

**Issue:**
```tsx
<div className="relative">
  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
  <Input className="pl-10 h-11 ..." />
</div>
```

**Problems:**
- Icon positioning code duplicated for each input (Mail, Lock, EyeOff)
- Magic numbers: `left-3`, `pl-10`, `right-3`, `pr-12`
- Icon size `h-4 w-4` hardcoded
- Pattern not componentized → must be copied for every icon input

**Severity:** Medium  
**Impact:** Code duplication, maintenance burden, inconsistent spacing if numbers change  
**Effort:** Medium (create InputWithIcon component)

---

### 49. Signup Page (signup/page.tsx) Password Strength Indicator

**File:** `apps/web/app/signup/page.tsx` (lines 83-98, 177-193)

**Issue:**
```tsx
const getPasswordStrength = (password: string) => {
  let score = 0
  if (password.length >= 8) score++
  if (/[a-z]/.test(password)) score++
  // ... etc
}
```

**Problems:**
- Password strength logic hardcoded in component (should be utility function)
- Duplicates validation logic from zod schema (lines 15-18)
- Color array: `['bg-red-500', 'bg-orange-500', ...]` hardcoded, not using theme
- Animation on every keystroke with Framer Motion (performance concern)
- Not accessible: color-only indicator (needs text labels ✓, but animation distracts)

**Severity:** Medium  
**Impact:** Code duplication, theme bypass, performance overhead  
**Effort:** Low (extract to utility, use theme colors)

---

### 50. Signup Page Custom Checkbox

**File:** `apps/web/app/signup/page.tsx` (lines 233-258)

**Issue:**
```tsx
<input type="checkbox" checked={field.value} className="sr-only" />
<div className={`w-5 h-5 border-2 rounded cursor-pointer ... ${field.value ? 'bg-gray-900 border-gray-900' : 'border-gray-300 hover:border-gray-400'}`}
  onClick={() => field.onChange(!field.value)}>
  {field.value && <Check className="w-3 h-3 text-white" />}
</div>
```

**Problems:**
- Native input hidden, loses native accessibility features
- Custom div not in tab order (native input is, but hidden)
- Focus state not visible (native input has focus but custom div doesn't reflect it)
- Hardcoded `bg-gray-900` not theme color
- Click handler on div redundant (native input change should trigger)
- Size `w-5 h-5` inconsistent (checkboxes typically 16px = `w-4 h-4`)

**Severity:** High (accessibility)  
**Impact:** Keyboard users can't interact, screen readers confused  
**Effort:** Medium (properly style native checkbox or use Radix Checkbox)

---

### 51. Button Component (button.tsx) Missing Variants

**File:** `packages/ui/src/button.tsx`

**Defined Variants:**
- default, destructive, outline, secondary, ghost, link

**Gaps:**
1. **No success variant:** Dashboard uses custom green buttons nowhere else
2. **No loading variant:** Loading state implemented ad-hoc each time
3. **No icon-only variant distinction:** `size="icon"` exists but no visual distinction
4. **No full-width utility:** Auth pages use `className="w-full"` repeatedly
5. **Tertiary actions:** Unclear if `ghost` or `secondary` should be used

**Usage Analysis:**
- `default`: Rarely used (mostly custom classes override)
- `destructive`: Never used (delete buttons don't exist yet)
- `outline`: Used correctly (Dashboard, Projects)
- `secondary`: Not used
- `ghost`: Not used
- `link`: Not used

**Severity:** Medium  
**Impact:** Developers bypass component system, inconsistent buttons  
**Effort:** Low (extend variants, document usage)

---

### 52. Card Component (card.tsx) Missing Variants

**File:** `packages/ui/src/card.tsx`

**Current Implementation:**
- Single default style with `border`, `rounded-xl`, `shadow-sm`
- Projects page overrides: `border-0 shadow-lg` (line 236 in projects/page.tsx)
- Dashboard overrides: `border-0 shadow-lg` (line 139 in dashboard/page.tsx)
- Auth pages override: `border-0 shadow-2xl` (line 68 in login/page.tsx)

**Missing Variants:**
1. **Elevated:** Shadow-lg without border (most common override)
2. **Flat:** No shadow, only border
3. **Interactive:** Hover effects built-in
4. **Outlined:** Thicker border, no shadow

**Severity:** Medium  
**Impact:** Constant className overrides, inconsistent card appearance  
**Effort:** Low (add variant system to Card)

---

### 53. Input Component (input.tsx) Missing Types

**File:** `packages/ui/src/input.tsx`

**Current:**
- Generic input, styled for text type
- Auth pages override for icons, height, background

**Missing:**
1. **Search input variant:** Projects page custom wraps with Search icon
2. **Number input styling:** Default browser spinners ugly
3. **Date/time input styling:** Default browser pickers inconsistent
4. **File input styling:** No custom styling defined

**Severity:** Low  
**Impact:** Future feature gaps, inconsistent specialized inputs  
**Effort:** Medium (create variants as needed)

---

### 54. Dialog Component (dialog.tsx) Broken Implementation

**File:** `packages/ui/src/dialog.tsx`, `globals.css` (lines 107-146)

**Issues:**
1. **DialogContent minimal styling:**
```tsx
<DialogPrimitive.Content className={cn("grid gap-4", className)}>
```
→ Missing positioning, sizing, background, border-radius

2. **Global CSS override required:**
- 18 lines of !important styles
- Hardcoded positioning, colors, dimensions
- Breaks dark mode
- Comment admits this is a workaround, not a fix

3. **Close button positioning:**
```tsx
<DialogPrimitive.Close className="absolute right-4 top-4 ...">
```
→ Positioned relative to content, which has no position context

**Why It's Broken:**
- Radix Dialog expects DialogContent to have fixed positioning
- Component doesn't provide proper styling
- Developer attempted to fix with global CSS instead of fixing component

**Severity:** High  
**Impact:** Fragile dialogs, dark mode broken, hard to customize  
**Effort:** High (reimplement DialogContent with proper Radix patterns)

---

### 55. Tabs Component (tabs.tsx) Limited Usage

**File:** `packages/ui/src/tabs.tsx`

**Current Usage:**
- Only on auth pages for Sign In / Sign Up toggle
- Wrapped in Link components (login/page.tsx line 96, signup/page.tsx line 110)

**Issues:**
1. **Link wrapping TabsTrigger:**
```tsx
<Link href="/signup" className="w-full">
  <TabsTrigger value="signup" className="w-full text-sm font-medium">
    Sign Up
  </TabsTrigger>
</Link>
```
→ Breaks Radix Tabs behavior (triggers should control content, not navigate)

2. **Tabs as navigation:** Misuse of tabs pattern; should be navigation links or buttons
3. **No actual tab content switching:** TabsContent exists but with only one value shown
4. **Style overrides:** `grid w-full grid-cols-2 mb-6` added every time

**Severity:** Medium  
**Impact:** Confusing UX (tabs that navigate), accessibility issues, misused pattern  
**Effort:** Medium (replace with proper navigation component)

---

### 56. Form Component Duplication

**Files:** `packages/ui/src/form.tsx`, `apps/web/components/ui/form.tsx`

**Differences:**
1. **Import paths:**
   - packages: `import { cn } from "./utils"`
   - apps: `import { cn } from "@/lib/utils"`
   - apps: `import { Label } from "@fuckdb/ui"`

2. **Implementation:** Identical otherwise

**Problem:**
- Two sources of truth
- Changes must be synchronized manually
- Import conflicts possible
- Auth pages import from `@fuckdb/ui` which resolves to packages version
- Dashboard/Projects pages don't use form component

**Severity:** Medium  
**Impact:** Maintenance burden, potential divergence  
**Effort:** Low (delete duplicate, use single source)

---

### 57. API Client (lib/api.ts) Error Handling

**File:** `apps/web/lib/api.ts` (lines 66-81)

**Issue:**
```tsx
catch (error) {
  console.error(`API Request failed: ${endpoint}`, error);
  throw error;
}
```

**Problems:**
1. **Generic error thrown:** Loses structure, always shows as generic Error
2. **No error normalization:** Backend may return different formats
3. **No retry logic:** Network failures fail immediately
4. **Console.error in production:** Leaks info to browser console
5. **No error tracking:** No Sentry/logging service integration
6. **Unclear error types:** Throws `any`, not typed error objects

**Examples of Issues:**

**Auth error handling:**
```tsx
form.setError('root', {
  message: error.message || 'An unexpected error occurred. Please try again.'
})
```
→ `error.message` may be technical backend error, not user-friendly

**Projects error:**
```tsx
setFormError(error.message || 'Failed to create project. Please try again.')
```
→ Same issue, no error message transformation

**Severity:** Medium  
**Impact:** Unhelpful error messages, poor debugging, no error monitoring  
**Effort:** Medium (implement proper error handling layer)

---

## Prioritized Fix List

### Critical Priority (High Severity, High Impact, Do First)

| # | Issue | Severity | Impact | Effort | Files |
|---|-------|----------|--------|--------|-------|
| 3 | Hardcoded CSS Fixes for Radix Dialog | High | Fragile, dark mode broken | Medium | `globals.css`, `dialog.tsx` |
| 8 | Missing Typography Scale | High | Visual hierarchy broken | Medium | All components |
| 10 | Text Color Inconsistencies | High | Dark mode incompatible | Medium | All components |
| 11 | Dark Mode Not Implemented | High | Accessibility gap | High | All files |
| 12 | Hardcoded Color Values | High | Theme system bypassed | High | All pages |
| 13 | Low Contrast Issues | High | WCAG violation | Medium | Auth pages, Dashboard |
| 21 | Missing Component States | High | Unclear feedback | Medium | All components |
| 25 | Missing Loading States | High | Poor UX feedback | Low | All pages |
| 31 | Missing ARIA Labels | High | Screen reader unusable | Medium | All pages |
| 32 | Semantic HTML Issues | High | Accessibility/SEO | Medium | All pages |
| 33 | Focus Order Issues | High | Keyboard unusable | High | Dashboard, Projects |
| 45 | Home Page Design Disconnect | High | Brand confusion | Medium | `page.tsx` |
| 50 | Custom Checkbox Accessibility | High | Keyboard broken | Medium | `signup/page.tsx` |
| 54 | Dialog Implementation Broken | High | Fragile, unmaintainable | High | `dialog.tsx` |

**Total Critical: 14 items**

---

### High Priority (Medium Severity, Medium-High Impact)

| # | Issue | Severity | Impact | Effort | Files |
|---|-------|----------|--------|--------|-------|
| 1 | Tailwind v4 Config Drift | High | System fragility | Medium | `globals.css` |
| 2 | Duplicate Form Components | Medium | Maintenance burden | Low | `form.tsx` (both) |
| 4 | Inconsistent Border Radius | Medium | Visual inconsistency | Low | All components |
| 5 | Inconsistent Container Max-Width | Medium | Layout quality | Low | Dashboard, Projects |
| 7 | Responsive Breakpoint Issues | Medium | Tablet layouts poor | Medium | All pages |
| 14 | Inconsistent Accent Color | Medium | Brand confusion | Low | Projects, Dashboard |
| 15 | Button Variant Inconsistencies | Medium | Component bypass | Low | `button.tsx` |
| 16 | Card Spacing Inconsistencies | Medium | Visual rhythm off | Low | `card.tsx` |
| 17 | Input Pattern Fragmentation | Medium | Maintenance burden | Medium | Auth pages |
| 20 | Form Duplication Issues | Medium | Maintenance risk | Low | `form.tsx` |
| 22 | Spacing Scale Inconsistencies | Medium | Visual rhythm | Low | All components |
| 24 | Density Inconsistencies | Medium | Cognitive load | Medium | All pages |
| 26 | Hover State Inconsistencies | Medium | Interactivity unclear | Medium | All components |
| 27 | Focus State Gaps | Medium | Keyboard UX | Medium | All interactive elements |
| 28 | Error State Inconsistencies | Medium | Error hierarchy unclear | Low | Auth, Projects |
| 29 | Missing Success Feedback | Medium | Action uncertainty | Medium | All pages |
| 34 | Missing Skip Navigation | Medium | Keyboard frustration | Low | Dashboard, Projects |
| 35 | Color as Only Indicator | Medium | Color-blind users | Low | Auth, Dashboard |
| 36 | Auth Pages Not Responsive | Medium | Wasted space | Low | Auth pages |
| 39 | Mobile Navigation Missing | Medium | Small phone breakage | Medium | Dashboard, Projects |
| 40 | Overflow Handling Missing | Medium | Layout breakage | Low | All pages |
| 43 | Error Message Consistency | Medium | User confusion | Medium | All pages, `api.ts` |
| 48 | Login Icon Positioning | Medium | Code duplication | Medium | `login/page.tsx` |
| 49 | Password Strength Logic | Medium | Duplication, performance | Low | `signup/page.tsx` |
| 51 | Button Missing Variants | Medium | Component bypass | Low | `button.tsx` |
| 52 | Card Missing Variants | Medium | Constant overrides | Low | `card.tsx` |
| 55 | Tabs Misused as Navigation | Medium | Accessibility, UX | Medium | Auth pages |
| 57 | API Error Handling | Medium | Poor debugging, UX | Medium | `api.ts` |

**Total High Priority: 28 items**

---

### Medium Priority (Low Severity, Polish Items)

| # | Issue | Severity | Impact | Effort | Files |
|---|-------|----------|--------|--------|-------|
| 6 | Grid System Fragmentation | Low | Subtle inconsistency | Low | Dashboard, Projects |
| 9 | Monospace Font Underused | Low | Missed opportunity | Low | All pages |
| 18 | Dialog Styling Issues | Low | (Covered by #54) | - | - |
| 19 | Tabs Custom Styles | Low | Maintenance | Low | `tabs.tsx` |
| 23 | Padding vs Margin Mix | Low | Layout quirks | Low | All components |
| 30 | Disabled State Inconsistencies | Low | Subtle UX | Low | All components |
| 37 | Header Padding Jumps | Low | Minor visual shift | Low | Dashboard, Projects |
| 38 | Grid Breakpoint Issues | Low | Specific screen sizes | Low | Projects |
| 41 | Placeholder Inconsistencies | Low | Polish issue | Low | All inputs |
| 42 | Empty State Messaging | Low | Guidance quality | Low | Projects, Dashboard |
| 44 | Button Label Inconsistencies | Low | Polish issue | Low | All buttons |
| 46 | Dashboard Avatar Placeholder | Low | Branding | Low | Dashboard |
| 47 | Projects Avatar Logic | Low | Personalization | Low | Projects |
| 53 | Input Missing Types | Low | Future gap | Medium | `input.tsx` |
| 56 | Form Duplication | Low | (Covered by #2) | - | - |

**Total Medium Priority: 13 items (15 minus 2 duplicates)**

---

## Summary Statistics

**Total Unique Issues: 57**

**By Severity:**
- Critical (High severity): 14 issues
- High Priority (Medium severity): 28 issues
- Medium Priority (Low severity): 15 issues

**By Effort:**
- Low effort: 25 issues
- Medium effort: 25 issues
- High effort: 7 issues

**By Category:**
- Global System: 4 issues
- Layout/Grid: 6 issues
- Typography: 5 issues
- Color/Contrast: 5 issues
- Components: 11 issues
- Spacing: 4 issues
- States/Feedback: 6 issues
- Accessibility: 5 issues
- Responsiveness: 5 issues
- Content: 4 issues
- File-specific: 13 issues

---

## Conclusion and Call to Action

### Current State Assessment

The FuckDB web application exhibits **fragmented design language** stemming from:
1. **Hybrid origins:** Next.js starter template mixed with custom shadcn/ui components
2. **Incomplete design system:** Tokens defined but not enforced
3. **Tailwind v4 migration incomplete:** Old patterns coexist with new CSS layer approach
4. **Component library immature:** Missing variants, broken implementations, duplication
5. **Accessibility neglected:** WCAG violations in keyboard navigation, focus states, semantic HTML
6. **Dark mode abandoned mid-implementation:** Tokens exist but not applied

### Immediate Actions Required

**🚨 STOP shipping features until these critical issues are resolved:**

1. **Fix Dialog component properly** (Issue #54, #3)
   - Remove global CSS hacks
   - Implement proper Radix positioning
   - Test dark mode

2. **Establish typography scale** (Issue #8)
   - Define h1-h6 semantic hierarchy
   - Document when to use each size/weight
   - Refactor all headings and body text

3. **Replace hardcoded colors with tokens** (Issue #10, #12)
   - Audit every `text-gray-*`, `bg-gray-*`, `bg-blue-*` usage
   - Map to semantic tokens
   - Test dark mode compatibility

4. **Implement dark mode** (Issue #11)
   - Add theme toggle to header
   - Test all pages in dark mode
   - Fix hardcoded light colors

5. **Fix accessibility violations** (Issue #31, #32, #33, #50)
   - Add ARIA labels to all interactive elements
   - Convert divs to semantic HTML
   - Fix keyboard navigation
   - Properly implement custom checkbox

6. **Establish loading/error feedback** (Issue #21, #25, #28)
   - Create LoadingSpinner component
   - Standardize error alert component
   - Add success toast system

### Long-Term Remediation Plan

**Phase 1 (Week 1-2): Foundation**
- Consolidate design tokens in single source
- Document spacing scale, typography scale, color system
- Create missing component variants (Button, Card, Input)
- Remove duplicate form component

**Phase 2 (Week 3-4): Component Library**
- Fix Dialog implementation
- Create IconInput wrapper
- Implement all component states (hover, focus, active, disabled, loading)
- Build empty state pattern component

**Phase 3 (Week 5-6): Pages Refactor**
- Redesign home page to match app aesthetic
- Replace all hardcoded colors with tokens
- Add skip navigation links
- Implement mobile navigation

**Phase 4 (Week 7-8): Accessibility & Polish**
- Full WCAG audit
- Add ARIA attributes
- Fix keyboard navigation
- Semantic HTML refactor
- Contrast ratio verification

**Phase 5 (Week 9-10): Dark Mode & Testing**
- Implement dark mode toggle
- Test all components in both themes
- Cross-browser testing
- Mobile device testing
- Screen reader testing

### Design System Requirements

**Before adding new features, establish:**

1. **Design Tokens Document:**
   - All color tokens with WCAG contrast ratios
   - Typography scale with semantic names
   - Spacing scale with usage guidelines
   - Border-radius scale
   - Shadow elevation scale
   - Breakpoint definitions

2. **Component Documentation:**
   - All variants with visual examples
   - Usage guidelines (when to use which variant)
   - Code examples
   - Accessibility notes
   - State demonstrations (hover, focus, disabled, loading, error)

3. **Page Templates:**
   - Standard layouts (auth, dashboard, list, detail)
   - Header/footer patterns
   - Empty states
   - Error pages
   - Loading states

4. **Accessibility Checklist:**
   - Keyboard navigation map
   - Screen reader testing script
   - WCAG Level AA compliance checklist
   - Color contrast verification

### Enforcement Mechanisms

**To prevent regression:**

1. **PR Review Checklist:**
   - [ ] No hardcoded colors (use tokens)
   - [ ] No custom spacing (use scale)
   - [ ] Component variants used (not className overrides)
   - [ ] ARIA attributes on interactive elements
   - [ ] Focus states visible
   - [ ] Tested in dark mode
   - [ ] Responsive at all breakpoints
   - [ ] Loading/error states implemented

2. **Linting Rules:**
   - Forbid `className` overrides on size/color props
   - Warn on hardcoded hex/rgb colors
   - Enforce semantic HTML (no clickable divs)
   - Require alt text on images

3. **Storybook/Component Library:**
   - All components documented with examples
   - Visual regression testing
   - Accessibility testing automated

4. **Design Review:**
   - Weekly design consistency reviews
   - Token usage audit
   - Accessibility spot checks

---

## Final Directive

**🎯 ALL DESIGN INCONSISTENCIES LISTED IN THIS REPORT MUST BE FIXED BEFORE CONSIDERING THE UI SYSTEM PRODUCTION-READY.**

**The development team must:**
1. Adopt a unified, token-driven design system
2. Eliminate all hardcoded colors, spacing, and typography values
3. Properly implement the component library without workarounds
4. Ensure WCAG Level AA compliance across all pages
5. Test and support dark mode
6. Document all patterns and components

**No new features should be built until the foundation is solid.** Technical debt compounds exponentially—addressing these issues now will save months of refactoring later.

**This is not optional polish. This is foundational work required for a professional, accessible, maintainable application.**

---

*Report generated via MCP filesystem traversal and component analysis.  
Last updated: [Current Date]*  
*Total files analyzed: 25+ component files*  
*Total inconsistencies documented: 57*app/globals.css` (lines 1-146)

**Problem:**
- Design tokens are scattered: some in CSS variables (`:root` and `.dark`), others in `@theme inline`
- No single source of truth for spacing scale, typography scale, or breakpoints
- Developers mixing direct Tailwind utilities with CSS variables inconsistently
- The `--radius` token (0.625rem = 10px) is defined but derived values (`--radius-sm`, `--radius-md`, etc.) are rarely used
- Missing explicit font-size, line-height, and letter-spacing scales

**Impact:**
- **Severity:** High
- **User Impact:** Leads to visual inconsistency, unpredictable spacing, and harder maintenance
- **Effort:** Medium (requires establishing token system and refactoring)

---

### 2. Duplicate Form Components

**Issue:** Two separate `form.tsx` implementations exist:
- `packages/ui/src/form.tsx` (likely shadcn/ui default)
- `apps/web/components/ui/form.tsx` (customized version)

**Files:**
- `packages/ui/src/form.tsx`
- `apps/web/components/ui/form.tsx`

**Problem:**
- Login and Signup pages import from `@fuckdb/ui` which likely resolves to `packages/ui/src/form.tsx`
- Unclear which version is canonical; risk of behavior divergence
- Maintenance burden: changes must be synchronized across both files

**Impact:**
- **Severity:** Medium
- **User Impact:** Inconsistent form behavior, potential validation/styling bugs
- **Effort:** Low (consolidate into single source, update imports)

---

### 3. Hardcoded CSS Fixes for Radix Dialog

**Issue:** `globals.css` contains **!important-laden CSS overrides** (lines 107-146) to force Radix UI Dialog positioning and styling.

**File:** `apps/web/app/globals.css` (lines 107-146)

**Problem:**
```css
[role="dialog"] {
  position: fixed !important;
  top: 50% !important;
  left: 50% !important;
  transform: translate(-50%, -50%) !important;
  z-index: 9999 !important;
  background: white !important;
  padding: 1.5rem !important;
  border-radius: 0.5rem !important;
  /* ... 10+ more !important rules */
}
```
- Indicates Dialog component implementation is broken or misconfigured
- These global overrides will affect all dialogs indiscriminately
- Dark mode not considered (hardcoded `background: white !important`)
- Comment says "PERMANENT FIX" which suggests abandoning proper solution

**Impact:**
- **Severity:** High
- **User Impact:** Fragile dialog behavior, dark mode broken for dialogs
- **Effort:** Medium (fix Dialog component implementation properly)

---

### 4. Inconsistent Border Radius Values

**Issue:** Three distinct border-radius systems used across the codebase:

**Files:** Across all components

**System 1: Token-based (rarely used):**
- `rounded-lg` → `--radius-lg` (0.625rem = 10px)
- `rounded-md` → `--radius-md` (0.425rem = ~6.8px)
- `rounded-sm` → `--radius-sm` (0.225rem = ~3.6px)
- `rounded-xl` → `--radius-xl` (0.825rem = ~13.2px)

**System 2: Tailwind utilities (most common):**
- `rounded-md` (0.375rem = 6px)
- `rounded-lg` (0.5rem = 8px)
- `rounded-xl` (0.75rem = 12px)
- `rounded-full` (9999px)

**System 3: Hardcoded values:**
- `rounded` (0.25rem = 4px)
- Custom pixel values in CSS

**Examples:**
- **Buttons:** `rounded-md` (button.tsx line 8)
- **Cards:** `rounded-xl` (card.tsx line 6)
- **Inputs:** `rounded-md` (input.tsx line 8)
- **Dialog override:** `border-radius: 0.5rem !important` (globals.css line 114)
- **Auth page cards:** `rounded-full` for buttons (login/signup pages)

**Problem:**
- No consistent corner treatment; mixes sharp (4px), medium (6-8px), and rounded (10-12px)
- Auth pages use aggressive `rounded-full` for buttons creating jarring contrast with `rounded-xl` cards
- Default Next.js page (page.tsx) uses `rounded-full` extensively, clashing with dashboard/projects aesthetic

**Impact:**
- **Severity:** Medium
- **User Impact:** Visually jarring transitions between pages; unprofessional polish
- **Effort:** Low (define standard radius scale, apply consistently)

---

## Layout and Grid

### 5. Inconsistent Container Max-Width

**Issue:** Three different container patterns without semantic reasoning:

**Files:**
- `apps/web/app/page.tsx` (lines 5-6)
- `apps/web/app/dashboard/page.tsx` (lines 101, 114)
- `apps/web/app/projects/page.tsx` (lines 152, 175, 195)

**Patterns:**
1. **No container:** Auth pages (login, signup) use viewport-centered single-card layout
2. **`max-w-md`** (28rem = 448px): Auth page card wrappers
3. **`max-w-7xl`** (80rem = 1280px): Dashboard and Projects pages
4. **No max-width + full padding:** Default home page

**Problem:**
- Dashboard and Projects use `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` pattern
- Home page has no max-width, content stretches full viewport on ultrawide monitors
- No intermediate breakpoints for tablet-optimal layouts
- Padding inconsistency: `p-4` vs `p-8` vs `px-4 sm:px-6 lg:px-8`

**Impact:**
- **Severity:** Medium
- **User Impact:** Content too wide on large screens (readability), cramped on tablets
- **Effort:** Low (establish standard container component)

---

### 6. Grid System Fragmentation

**Issue:** Inconsistent grid implementations for card layouts.

**Files:**
- `apps/web/app/dashboard/page.tsx` (line 137)
- `apps/web/app/projects/page.tsx` (line 227)

**Examples:**

**Dashboard cards:**
```tsx
className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
```

**Projects grid:**
```tsx
className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
```

**Dashboard "Getting Started" section:**
```tsx
className="grid grid-cols-1 md:grid-cols-2 gap-4"
```

**Problem:**
- Different gap values: `gap-4` (1rem) vs `gap-6` (1.5rem)
- Inconsistent column counts at breakpoints
- No rationale for when to use which pattern
- Could benefit from responsive grid utility or component

**Impact:**
- **Severity:** Low
- **User Impact:** Subtle layout shifts between pages, inconsistent density
- **Effort:** Low (standardize gap values, document grid patterns)

---

### 7. Responsive Breakpoint Inconsistencies

**Issue:** Tailwind's default breakpoints used inconsistently; some components respond at `sm:`, others skip to `md:` or `lg:`.

**Files:** All page components

**Examples:**
- Home page: `sm:p-20`, `sm:items-start`, `sm:flex-row`, `sm:text-base` (very granular)
- Dashboard/Projects headers: `sm:px-6 lg:px-8` (skips md)
- Auth page cards: No responsive variants at all (static layout)
- Dashboard cards: `md:grid-cols-2 lg:grid-cols-4` (skips sm)

**Problem:**
- Mobile-first approach inconsistently applied
- Some breakpoints chosen arbitrarily (no documented reason for skipping md)
- Auth pages not responsive to tablet landscape
- Home page over-responsive with too many breakpoint shifts

**Impact:**
- **Severity:** Medium
- **User Impact:** Awkward layouts on tablets and small laptops (768-1024px range)
- **Effort:** Medium (audit all breakpoints, establish responsive patterns)

---

## Typography

### 8. Missing Typography Scale

**Issue:** No defined typography system; font sizes, weights, and line-heights applied ad-hoc.

**Files:** All components

**Current State:**
- Font families: Geist Sans (primary), Geist Mono (code) defined in layout.tsx
- Sizes used without system: `text-sm`, `text-base`, `text-lg`, `text-xl`, `text-2xl`, `text-3xl`, `text-4xl`
- No h1-h6 semantic heading scale
- Line-height rarely specified, defaults used
- Letter-spacing: only `tracking-tight` and `tracking-[-.01em]` used sporadically

**Examples:**

**Dashboard welcome heading:**
```tsx
className="text-4xl font-bold text-gray-900 mb-4"
```

**Projects page heading:**
```tsx
className="text-2xl font-bold text-gray-900"
```

**Card titles vary:**
- `text-sm font-medium` (Dashboard stat cards)
- `text-xl font-bold` (Projects cards)
- `text-lg font-semibold` (Dialog titles)
- `text-3xl font-bold` (Auth page titles)

**Problem:**
- No clear hierarchy: when to use which size/weight
- Inconsistent title sizes between pages (4xl vs 2xl vs 3xl)
- Mixing `font-medium`, `font-semibold`, `font-bold` without rationale
- Body text size inconsistent: some `text-sm`, others default `text-base`

**Impact:**
- **Severity:** High
- **User Impact:** Confusing visual hierarchy, harder to scan content
- **Effort:** Medium (define scale, refactor all text elements)

---

### 9. Monospace Font Usage Inconsistency

**Issue:** Geist Mono font defined but barely used; `font-mono` class applied inconsistently.

**Files:**
- `apps/web/app/layout.tsx` (font definition)
- `apps/web/app/page.tsx` (usage example)

**Current State:**
- Geist Mono loaded and assigned to `--font-geist-mono` CSS variable
- Home page uses `font-mono` for code snippets (line 10)
- No other page uses monospace font
- No consistent pattern for when to use monospace (code blocks, API endpoints, IDs, etc.)

**Problem:**
- Font loaded but underutilized (performance waste)
- No semantic usage guidelines
- Could be used for project IDs, database names, technical content but isn't

**Impact:**
- **Severity:** Low
- **User Impact:** Minimal, but missed opportunity for technical aesthetic
- **Effort:** Low (document usage, apply where appropriate)

---

### 10. Text Color Inconsistencies

**Issue:** Mixing gray scale values and semantic color tokens unpredictably.

**Files:** All components

**Gray Scale Used:**
- `text-gray-400`, `text-gray-500`, `text-gray-600`, `text-gray-700`, `text-gray-900`

**Semantic Tokens (defined but underused):**
- `text-foreground`, `text-muted-foreground`, `text-primary-foreground`, `text-card-foreground`

**Examples:**

**Dashboard:**
- "Welcome back" heading: `text-gray-900`
- Description: `text-gray-600`
- User name in header: `text-gray-700`
- Card descriptions: `text-muted-foreground`

**Projects:**
- Page title: `text-gray-900`
- User name: `text-gray-700`
- Card titles: `text-gray-900` (with hover → `text-blue-600`)
- Empty state text: `text-gray-600` then `text-gray-900`

**Auth Pages:**
- Titles: `text-3xl font-bold tracking-tight` (no color = inherits)
- Descriptions: `text-gray-600`
- Labels: `text-gray-700`

**Problem:**
- Should use semantic tokens (`text-foreground`, `text-muted-foreground`) for dark mode compatibility
- Direct gray values will break in dark mode unless manually overridden
- No documented guidance on which gray shade for which purpose

**Impact:**
- **Severity:** High
- **User Impact:** Broken dark mode (grays don't adapt), poor contrast
- **Effort:** Medium (replace all gray classes with semantic tokens)

---

## Color and Contrast

### 11. Dark Mode Not Implemented

**Issue:** Dark mode CSS variables defined in `globals.css` but not applied anywhere.

**File:** `apps/web/app/globals.css` (lines 70-102)

**Current State:**
- `.dark` selector with complete dark mode palette exists
- Uses `oklch()` color space for smooth transitions
- No toggle mechanism in UI
- No `.dark` class applied to `<html>` or `<body>`
- Components hardcode light colors (see Dialog override: `background: white !important`)

**Problem:**
- Dark mode tokens unused; wasted design effort
- Modern users expect dark mode
- Some components will break even if dark mode is enabled (Dialog, auth pages with hardcoded gradients)

**Impact:**
- **Severity:** High
- **User Impact:** No dark mode option; accessibility issue for light-sensitive users
- **Effort:** High (implement toggle, test all components, fix hardcoded colors)

---

### 12. Hardcoded Color Values Breaking Token System

**Issue:** Extensive use of hardcoded color values instead of semantic tokens.

**Files:** All page components

**Examples:**

**Dashboard:**
- Background: `bg-gradient-to-br from-white via-gray-50 to-gray-100`
- Card: `bg-white/80 backdrop-blur-sm`
- Borders: `border-gray-200`
- Hovers: `hover:text-blue-600`

**Projects:**
- Button: `bg-blue-600 hover:bg-blue-700 text-white`
- Search input: `border-gray-200`
- Card hover: `group-hover:text-blue-600`
- Empty state icon: `text-gray-400`

**Auth Pages:**
- Card: `bg-white/80 backdrop-blur-sm`
- Input icons: `text-gray-400 hover:text-gray-600`
- Error alert: `bg-red-50 border-red-200 text-red-700`
- Buttons: `bg-gray-900 hover:bg-gray-800`

**Problem:**
- Should use `bg-primary`, `bg-secondary`, `bg-destructive`, `border-border`, `text-muted-foreground`
- Hardcoded values bypass dark mode adaptation
- `blue-600` used for actions but not part of theme palette
- Gray shades (`gray-50`, `gray-100`, `gray-200`) not mapped to semantic tokens

**Impact:**
- **Severity:** High
- **User Impact:** Dark mode impossible without extensive refactor
- **Effort:** High (replace all hardcoded colors with tokens)

---

### 13. Low Contrast Issues

**Issue:** Several color combinations likely fail WCAG AA contrast ratios.

**Files:** Auth pages, Dashboard cards

**Examples:**

**Auth pages:**
- Input icons: `text-gray-400` on `bg-white/50` (semi-transparent white) → likely fails AA for 24px+ text
- Muted text: `text-gray-600` on `bg-gradient-to-br from-white via-gray-50 to-gray-100` → borderline contrast

**Dashboard:**
- "Projects" count text: `text-muted-foreground` (oklch(0.556 0 0)) → may fail on `bg-card`
- Card descriptions: `text-muted-foreground` → needs testing

**Problem:**
- No documented contrast audit
- Semi-transparent backgrounds (`bg-white/80`, `bg-white/50`) reduce effective contrast
- `text-muted-foreground` ratio should be verified against all background tokens

**Impact:**
- **Severity:** High (accessibility)
- **User Impact:** Readability issues for low-vision users; WCAG compliance failure
- **Effort:** Medium (audit colors, adjust tokens to meet AA standard)

---

### 14. Inconsistent Accent Color Usage

**Issue:** Blue (`blue-600`, `blue-700`) used as primary action color but not in theme palette.

**Files:** Projects page, Dashboard cards

**Examples:**
- Projects "New project" button: `bg-blue-600 hover:bg-blue-700`
- Card hover states: `group-hover:text-blue-600`, `group-hover:bg-blue-50`, `group-hover:border-blue-200`
- Dialog footer button: `bg-blue-600 hover:bg-blue-700`

**Problem:**
- Theme defines `--color-primary` (oklch(0.205 0 0) = near-black)
- Blue is used for interactive elements but not in theme
- Creates confusion: is blue or black the primary color?
- If blue should be primary, update tokens; if black, stop using blue

**Impact:**
- **Severity:** Medium
- **User Impact:** Confusing brand identity, inconsistent call-to-action appearance
- **Effort:** Low (decide on accent color, update theme, refactor)

---

## Components and Patterns

### 15. Button Variant Inconsistencies

**Issue:** Button component has 6 variants but usage is inconsistent; custom button styles bypass component.

**File:** `packages/ui/src/button.tsx`

**Variants Defined:**
- `default` (primary)
- `destructive`
- `outline`
- `secondary`
- `ghost`
- `link`

**Sizes Defined:**
- `default` (h-9)
- `sm` (h-8)
- `lg` (h-10)
- `icon` (square)

**Usage Issues:**

**Projects page "New project" button:**
```tsx
<Button className="bg-blue-600 hover:bg-blue-700 text-white ...">
```
→ Should use `variant="default"` with blue as primary color in theme

**Dashboard "Sign Out" button:**
```tsx
<Button variant="outline" size="sm" className="flex items-center space-x-2">
```
→ Correct usage

**Auth page submit button:**
```tsx
<Button className="w-full h-11 bg-gray-900 hover:bg-gray-800 text-white ...">
```
→ Should use `variant="default"` with adjusted theme, or new `size="lg"` variant

**Problem:**
- Developers bypassing component variants with inline styles
- `h-11` used on auth pages but not defined as size variant
- No destructive variant used anywhere (feature gap?)
- `ghost` and `link` variants unused (remove or document)

**Impact:**
- **Severity:** Medium
- **User Impact:** Inconsistent button appearance and behavior
- **Effort:** Low (enforce variant usage, extend variants if needed)

---

### 16. Card Component Spacing Inconsistencies

**Issue:** Card component defines standard spacing but manual overrides are common.

**File:** `packages/ui/src/card.tsx`

**Default Spacing:**
- Card: `py-6 gap-6` (1.5rem vertical padding and gap)
- CardHeader/Content/Footer: `px-6` (1.5rem horizontal padding)

**Override Examples:**

**Dashboard "Getting Started" card:**
```tsx
<div className="p-4 border border-gray-200 rounded-lg bg-gray-50/50">
```
→ Custom padding `p-4` (1rem) instead of CardContent `px-6`

**Projects cards:**
```tsx
<CardHeader className="pb-4">
```
→ Overrides default `py-6` with custom `pb-4`

**Auth page cards:**
```tsx
<CardContent className="p-6">
```
→ Correctly uses 1.5rem padding

**Problem:**
- Manual overrides break consistency
- No documented reason for when to deviate from defaults
- `pb-4` (1rem) vs `py-6` (1.5rem) creates visual rhythm issues

**Impact:**
- **Severity:** Medium
- **User Impact:** Cards feel different densities across pages
- **Effort:** Low (remove overrides, use default spacing)

---

### 17. Input Component Pattern Fragmentation

**Issue:** Input component extended with wrapper patterns for icons, but implementation inconsistent.

**File:** `packages/ui/src/input.tsx` (base), auth pages (extended)

**Base Input:**
- Height: `h-9` (2.25rem = 36px)
- Padding: `px-3 py-1`
- Border radius: `rounded-md`

**Auth Pages Pattern:**
```tsx
<div className="relative">
  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
  <Input className="pl-10 h-11 bg-white/50 border-gray-200 ..." />
</div>
```

**Issues:**
1. Icon positioning hardcoded in each usage (should be component)
2. Height override: `h-11` on auth pages vs `h-9` default
3. Background override: `bg-white/50` vs default transparent
4. Border color override: `border-gray-200` vs token `border-input`
5. No standardized icon-input pattern in component library
6. Password visibility toggle implemented ad-hoc (duplicated code)

**Problem:**
- Every icon input requires manual wrapper, icon, and padding adjustments
- Creates maintenance burden and visual inconsistencies
- Different heights for inputs across pages (36px vs 44px)

**Impact:**
- **Severity:** Medium
- **User Impact:** Inputs feel different sizes/weights on different pages
- **Effort:** Medium (create IconInput wrapper component)

---

### 18. Dialog Component Implementation Issues

**Issue:** Dialog component exists but requires global CSS override hacks to function.

**File:** `packages/ui/src/dialog.tsx`, `apps/web/app/globals.css` (lines 107-146)

**Component Implementation:**
```tsx
<DialogContent className={cn("grid gap-4", className)} {...props}>
```
→ Minimal styling, relies on Radix UI defaults

**Global Override Required:**
- 18 lines of CSS with `!important` flags
- Hardcoded positioning, colors, dimensions
- Comment: "Fix for Radix UI Dialog positioning - PERMANENT FIX"

**Problem:**
- Component not properly configured
- Global CSS affects all dialogs, removes flexibility
- Dark mode broken (hardcoded `background: white !important`)
- Indicates developer gave up on proper implementation

**Usage Example (Projects page):**
```tsx
<Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
  <DialogContent className="sm:max-w-[500px]">
```
→ Requires `sm:max-w-[500px]` to override global hardcoded width

**Impact:**
- **Severity:** High
- **User Impact:** Fragile dialogs, dark mode broken, poor mobile experience
- **Effort:** High (properly implement DialogContent with Radix positioning)

---

### 19. Tabs Component Styling Inconsistencies

**Issue:** Tabs component used only on auth pages with custom styles that differ from component defaults.

**File:** `packages/ui/src/tabs.tsx`, auth pages

**Component Defaults:**
- TabsList: `bg-muted` with `rounded-lg` and `p-[3px]`
- TabsTrigger: complex state-dependent styling

**Auth Pages Usage:**
```tsx
<TabsList className="grid w-full grid-cols-2 mb-6">
  <TabsTrigger value="login" className="text-sm font-medium">
```

**Custom additions:**
- `grid w-full grid-cols-2` layout
- `mb-6` spacing
- `text-sm font-medium` typography

**Problem:**
- Grid layout should be part of component for common pattern
- Manual spacing added each time
- Typography overrides component defaults
- Wrapping TabsTrigger in Link components (Login page) may break accessibility

**Impact:**
- **Severity:** Low
- **User Impact:** Minimal, but harder to maintain
- **Effort:** Low (create Tabs variant for grid layout)

---

### 20. Form Component Duplication and Inconsistencies

**Issue:** Two form.tsx files with different implementations; form field components inconsistently styled.

**Files:**
- `packages/ui/src/form.tsx`
- `apps/web/components/ui/form.tsx`

**Differences:**
- Both use react-hook-form and Radix Label
- Both implement FormField, FormItem, FormLabel, FormControl, FormMessage
- Import paths differ: one uses `@/lib/utils`, other uses `@fuckdb/ui`
- Potential behavior divergence if both are maintained

**FormItem Spacing:**
```tsx
<div data-slot="form-item" className={cn("grid gap-2", className)} {...props} />
```
→ `gap-2` (0.5rem = 8px) between label and input

**Auth Pages:**
- Forms use `space-y-4` (1rem = 16px) between FormItems
- Inconsistent with component's `gap-2` internal spacing
- Creates uneven vertical rhythm

**Impact:**
- **Severity:** Medium
- **User Impact:** Forms feel cramped or spacious unpredictably
- **Effort:** Low (consolidate to single implementation, standardize spacing)

---

### 21. Missing Component States

**Issue:** Components lack complete state styling (hover, focus, active, disabled, loading, error).

**Files:** All UI components

**Button Component:**
- ✅ Hover defined
- ✅ Disabled defined (`disabled:opacity-50`)
- ✅ Focus-visible defined
- ❌ Active/pressed state missing
- ❌ Loading state ad-hoc (auth pages manually add spinning icon)

**Input Component:**
- ✅ Focus-visible defined
- ✅ Disabled defined
- ✅ Error state (aria-invalid) defined
- ❌ Read-only state missing
- ❌ Success state missing

**Card Component:**
- ✅ Hover defined on Projects cards (`hover:shadow-xl`)
- ❌ Selected/active state missing
- ❌ Disabled state missing
- ❌ Loading skeleton missing

**Problem:**
- Loading states implemented manually each time (Loader2 + animation)
- Error states rely on ARIA attributes but visual feedback inconsistent
- No standard pattern for disabled/read-only UI elements
- Card interactivity varies: some clickable, some not, visual feedback inconsistent

**Impact:**
- **Severity:** High
- **User Impact:** Unpredictable interactions, unclear feedback
- **Effort:** Medium (define all states for each component)

---

## Spacing and Density

### 22. Inconsistent Spacing Scale Usage

**Issue:** Manual spacing values used instead of systematic scale.

**Files:** All components

**Tailwind Spacing Scale Available:**
- 0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 56, 64, etc.

**Examples of Inconsistency:**

**Dashboard:**
- Main container: `py-8` (2rem)
- Card grid: `gap-6` (1.5rem)
- Welcome section: `py-12` (3rem)
- Header: `py-4` (1rem)

**Projects:**
- Main container: `pb-12` (3rem)
- Search bar section: `py-6` (1.5rem)
- Card grid: `gap-6` (1.5rem)

**Auth Pages:**
- Card content: `p-6` (1.5rem)
- Form fields: `space-y-4` (1rem)
- Button height: `h-11` (2.75rem) ← **non-standard**

**Problem:**
- `h-11` not in default Tailwind scale (should be 10, 12, or custom)
- Mixing `py-8`, `py-12`, `py-6`, `py-4` without clear hierarchy
- Gap values vary: `gap-4`, `gap-6`, `gap-2`
- No documented spacing system (when to use 4 vs 6 vs 8)

**Impact:**
- **Severity:** Medium
- **User Impact:** Visual rhythm feels off, crowded in places, spacious in others
- **Effort:** Low (document spacing scale, audit and normalize)

---

### 23. Padding vs Margin Inconsistencies

**Issue:** No clear guidelines on when to use padding vs margin; mix creates collapsing margin issues.

**Files:** All page components

**Examples:**

**Dashboard Cards:**
```tsx
<motion.div className="space-y-6">
  <div className="text-center py-12">
    <h2 className="text-4xl font-bold text-gray-900 mb-4">
```
→ Outer `py-12`, inner `mb-4`

**Projects Page:**
```tsx
<div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
```
→ Uses `gap-4` (flex gap)

**Auth Pages:**
```tsx
<Tabs value="login" className="w-full">
  <TabsList className="grid w-full grid-cols-2 mb-6">
```
→ Uses `mb-6` on child

**Problem:**
- Mixing margin, padding, and gap utilities
- Margin collapse can cause unexpected spacing
- No convention: some components use gap, others use space-y, others use margin
- `mb-4`, `mb-6`, `mb-2` used inconsistently for element separation

**Impact:**
- **Severity:** Low
- **User Impact:** Subtle spacing quirks, harder to debug layouts
- **Effort:** Low (establish margin/padding conventions)

---

### 24. Density Inconsistencies Between Pages

**Issue:** Auth pages feel spacious, Dashboard/Projects feel dense, Home page feels cluttered.

**Files:** All pages

**Metrics:**

**Auth Pages:**
- Input height: 44px (`h-11`)
- Card padding: 24px (`p-6`)
- Field spacing: 16px (`space-y-4`)
- Density: **Low** (comfortable)

**Dashboard:**
- Stat card padding: 24px (default CardHeader/Content)
- Grid gap: 24px (`gap-6`)
- Text sizes: large (4xl, 2xl)
- Density: **Medium**

**Projects:**
- Card padding: 24px default, custom `pb-4` in header
- Grid gap: 24px
- Search + button section: compact
- Density: **Medium-High**

**Home Page:**
- Content gap: 32px (`gap-[32px]`)
- Footer gap: 24px (`gap-[24px]`)
- Overall layout: dense with large gaps
- Density: **Variable**

**Problem:**
- No consistent density target
- Auth pages optimized for focus, but too spacious for power users
- Dashboard mixes comfortable spacing with dense info cards
- Home page has unusual gap values (`gap-[32px]`, `gap-[24px]`)

**Impact:**
- **Severity:** Medium
- **User Impact:** Disorienting transitions between pages, cognitive load
- **Effort:** Medium (define density tiers, apply consistently)

---

## States and Feedback

### 25. Missing Loading States

**Issue:** Loading indicators implemented ad-hoc with inline animations; no standard pattern.

**Files:** Auth pages, Dashboard, Projects

**Current Implementations:**

**Auth Pages (Login/Signup):**
```tsx
{isLoading ? (
  <div className="flex items-center gap-2">
    <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
      <Loader2 className="h-4 w-4" />
    </motion.div>
    Signing in...
  </div>
) : 'Sign In'}
```

**Dashboard/Projects Initial Load:**
```tsx
<motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
  <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-900 rounded-full" />
</motion.div>
```

**Problem:**
- Duplicated animation code across files
- Inconsistent spinner sizes: `h-4 w-4` vs `w-8 h-8`
- Inconsistent colors: Loader2 icon vs custom border spinner
- No loading state for: card actions, form submissions (except auth), data mutations
- Framer Motion used for simple rotation (overkill, could use CSS)

**Impact:**
- **Severity:** High
- **User Impact:** Unclear feedback during operations, no loading indicators on many actions
- **Effort:** Low (create LoadingSpinner component, apply everywhere)

---

### 26. Hover State Inconsistencies

**Issue:** Hover effects vary wildly in type, intensity, and duration.

**Files:** All components

**Hover Patterns Found:**

1. **Color change:**
   - Buttons: `hover:bg-primary/90`
   - Links: `hover:text-blue-600`
   - Icons: `hover:text-gray-600`

2. **Scale transform:**
   - Auth inputs: `whileFocus={{ scale: 1.02 }}`
   - Auth buttons: `whileHover={{ scale: 1.02 }}`, `whileTap={{ scale: 0.98 }}`

3. **Shadow elevation:**
   - Dashboard cards: `hover:shadow-xl` (from `shadow-lg`)
   - Auth cards: `shadow-2xl` (static, no hover)

4. **Background + border:**
   - Dashboard stat cards: `group-hover:bg-blue-50 group-hover:border-blue-200 group-hover:text-blue-600`

5. **Underline:**
   - Home page links: `hover:underline hover:underline-offset-4`

**Problem:**
- No consistent hover treatment for card-like elements
- Mixing CSS transitions (`transition-colors`, `transition-all`) with Framer Motion
- Some hovers instant, others transition-based
- Scale transforms (1.02) subtle to point of invisibility
- No documented hover intensity scale (subtle vs pronounced)

**Impact:**
- **Severity:** Medium
- **User Impact:** Inconsistent interactivity feedback, some elements feel "dead"
- **Effort:** Medium (standardize hover patterns per component type)

---

### 27. Focus State Implementation Gaps

**Issue:** Focus-visible states defined in components but inconsistently applied; some elements lack focus indication.

**Files:** All components

**Good Examples:**

**Button:**
```tsx
focus-visible:ring-ring/50 focus-visible:ring-[3px]
```

**Input:**
```tsx
focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]
```

**Bad Examples:**

**Auth page custom checkbox:**
```tsx
<input type="checkbox" className="sr-only" />
<div className={/* custom styled */ }>
```
→ Hidden input loses native focus ring; custom div has no focus indication

**Card click targets (Projects page):**
- Entire card clickable via `cursor-pointer` but no focus state
- If tab-focused, no visual indicator

**Dialog close button:**
```tsx
focus:ring-2 focus:ring-ring focus:ring-offset-2
```
→ Uses `focus` not `focus-visible`, may show on mouse click

**Problem:**
- Custom elements (checkbox, clickable cards) missing focus indicators
- Inconsistent ring size: `ring-2` vs `ring-[3px]`
- Some use `focus:`, others `focus-visible:` (latter is correct)
- No keyboard navigation testing documented

**Impact:**
- **Severity:** High (accessibility)
- **User Impact:** Keyboard users can't navigate effectively; WCAG violation
- **Effort:** Medium (audit all interactive elements, add focus states)

---

### 28. Error State Inconsistencies

**Issue:** Error handling UI varies from simple messages to styled alerts.

**Files:** Auth pages, Projects page

**Patterns Found:**

**Auth Pages (FormMessage):**
```tsx
<p className="text-destructive text-sm">{error?.message}</p>
```
→ Simple text, relies on component styling

**Auth Pages (Root Error):**
```tsx
<motion.div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
  {form.formState.errors.root.message}
</motion.div>
```
→ Styled alert box with background, border, padding

**Projects Page (Dialog Error):**
```tsx
<div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-3">
  {formError}
</div>
```
→ Similar styled alert but `rounded-md` vs `rounded-lg`

**Input Error (via aria-invalid):**
```tsx
aria-invalid:ring-destructive/20 aria-invalid:border-destructive
```
→ Visual ring + border change

**Problem:**
- Three different error presentation styles
- `rounded-lg` vs `rounded-md` for alerts
- No consistent error icon usage (some have, some don't)
- Field-level errors subtle (text only), form-level errors prominent (alert box)
- Colors: `text-red-600`, `text-red-700`, `text-destructive` all used

**Impact:**
- **Severity:** Medium
- **User Impact:** Confusing error hierarchy, some errors missed
- **Effort:** Low (standardize error alert component)

---

### 29. Success/Confirmation Feedback Missing

**Issue:** No success states or confirmation feedback after actions complete.

**Files:** All pages

**Missing Feedback:**
- Login/Signup: No success message before redirect
- Project creation: Modal closes immediately, no confirmation
- Dashboard: No welcome toast/message for first-time users
- No success variant in Button component

**Current Behavior:**
- Login: Click "Sign In" → instant redirect (if successful)
- Create project: Click "Create" → modal closes → project appears in list

**Problem:**
- Users unsure if action succeeded
- Silent failures possible (network error during redirect)
- No positive reinforcement for completed actions
- No toast/notification system implemented

**Impact:**
- **Severity:** Medium
- **User Impact:** Uncertainty about action outcomes, poor UX
- **Effort:** Medium (implement toast system, add success states)

---

### 30. Disabled State Inconsistencies

**Issue:** Disabled states defined in components but visual treatment varies.

**Files:** All components

**Component Definitions:**

**Button:**
```tsx
disabled:pointer-events-none disabled:opacity-50
```

**Input:**
```tsx
disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50
```

**Label:**
```tsx
group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50
```

**Issues:**
1. Button uses `pointer-events-none`, Input uses `cursor-not-allowed` (redundant)
2. Opacity 50% may fail contrast requirements for text
3. No visual "disabled" treatment beyond opacity (could add `disabled:bg-gray-100`)
4. Form fields during loading use `disabled={isLoading}` but loading state not visually distinct from disabled

**Impact:**
- **Severity:** Low
- **User Impact:** Disabled vs loading states look identical
- **Effort:** Low (refine disabled styling)

---

## Accessibility

### 31. Missing ARIA Labels and Roles

**Issue:** Many interactive elements lack proper ARIA attributes for screen readers.

**Files:** All pages

**Missing ARIA Attributes:**

**Auth Pages:**
- Icons in inputs decorative but not marked `aria-hidden="true"`
- Password visibility toggle button lacks `aria-label="Toggle password visibility"`
- Custom checkbox lacks proper role and aria-checked state

**Dashboard:**
- Stat cards clickable but not marked with `role="button"` or `role="link"`
- User avatar placeholder div lacks alt text equivalent
- Sign out button good: has visible text

**Projects:**
- Search input lacks `aria-label="Search projects"`
- Empty state illustration lacks `aria-hidden="true"` (decorative)
- Card click targets not focusable/keyboard-accessible

**Dialog:**
- Good: Uses Radix UI which handles ARIA
- Close button has `sr-only` text

**Problem:**
- Decorative icons announced to screen readers
- Interactive non-button elements not keyboard-accessible
- Form fields lack aria-describedby for error messages (Form component partially handles this)

**Impact:**
- **Severity:** High (accessibility)
- **User Impact:** Screen reader users unable to use app effectively; WCAG Level A violation
- **Effort:** Medium (audit all elements, add ARIA attributes)

---

### 32. Semantic HTML Issues

**Issue:** Divs used where semantic elements appropriate; impacts accessibility and SEO.

**Files:** All pages

**Examples:**

**Dashboard:**
```tsx
<div className="w-8 h-8 bg-gray-900 rounded-lg ...">
  <Home className="w-5 h-5 text-white" />
</div>
<h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
```
→ Should use `<header>` and `<h1>` for page title (h1 is present but wrapping div not semantic)

**Projects Page:**
```tsx
<div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 ...">
  <span className="text-white font-bold text-lg">U</span>
</div>
```
→ Avatar should be `<img>` with alt or `role="img"` with `aria-label`

**Card Components:**
- Used as links but implemented as divs
- Should be `<a>` or `<button>` for keyboard access

**Auth Pages:**
- Forms correctly use `<form>` element ✓
- Custom checkbox: native `<input type="checkbox" className="sr-only">` with styled div → partially semantic

**Home Page:**
- Uses `<main>`, `<footer>` ✓
- Links properly use `<a>` ✓

**Problem:**
- Mixing semantic (form, main, footer) with non-semantic (div everywhere)
- Headings not hierarchical: page title `text-2xl` or `text-4xl` but no `<h1>` wrapper context
- Lists (card grids, project lists) not using `<ul>` + `<li>`

**Impact:**
- **Severity:** High (accessibility)
- **User Impact:** Screen readers struggle with page structure; SEO suffers
- **Effort:** Medium (refactor to semantic HTML)

---

### 33. Focus Order and Keyboard Navigation Issues

**Issue:** Tab order unpredictable; some interactive elements not keyboard-accessible.

**Files:** Dashboard, Projects pages

**Issues:**

**Dashboard:**
- Header elements: User name text (not focusable) appears before Sign Out button in DOM but visually after
- Stat cards: Clickable but not in tab order (missing `tabindex="0"`)
- "Getting Started" section buttons tab-accessible ✓

**Projects:**
- Search input → New Project button: correct tab order ✓
- Project cards: Not keyboard-accessible, no focus state
- Dialog: Tab order within dialog correct (Radix handles) ✓

**Auth Pages:**
- Tab order: Email → Password → Show Password button → Submit ✓
- Custom checkbox: Native input hidden, custom div not in tab order if input removed from flow

**Problem:**
- Clickable cards should be `<a>` or `<button>` to enter tab order
- Visual order doesn't match DOM order in header
- No skip-to-content link for keyboard users
- No documented keyboard shortcuts (e.g., "/" to focus search)

**Impact:**
- **Severity:** High (accessibility)
- **User Impact:** Keyboard users can't access major features; WCAG Level A violation
- **Effort:** High (refactor interactive elements, test tab order)

---

### 34. Missing Skip Navigation Link

**Issue:** No "Skip to main content" link for keyboard/screen reader users.

**Files:** Dashboard, Projects pages (have headers)

**Current State:**
- Header is sticky (`sticky top-0`) with logo and actions
- No skip link provided
- Keyboard users must tab through header every page load

**Best Practice:**
```tsx
<a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-0 focus:left-0 ...">
  Skip to main content
</a>
```

**Impact:**
- **Severity:** Medium (accessibility)
- **User Impact:** Frustration for keyboard users; WCAG Level A guideline
- **Effort:** Low (add skip link component)

---

### 35. Color as Only Indicator

**Issue:** Some states/information conveyed through color alone without additional cues.

**Files:** Auth pages, Dashboard

**Examples:**

**Signup Password Strength:**
```tsx
<div className={`h-1 flex-1 rounded-full ${strength >= level ? strengthColors[strength - 1] : 'bg-gray-200'}`} />
<p className="text-xs text-gray-600">Password strength: {strengthLabels[strength - 1]}</p>
```
→ Good: Color + text label

**Auth Page Errors:**
```tsx
<div className="bg-red-50 border border-red-200 text-red-700 ...">
```
→ Poor: Red color is primary indicator (text helps but color is primary visual cue)

**Dashboard Card Hover:**
```tsx
group-hover:text-blue-600
```
→ Poor: Color change only, no icon or underline

**Form Validation:**
- Input aria-invalid adds red ring/border
- Error message text appears below
→ Borderline: Color + text, but color is primary visual cue

**Problem:**
- Red/green for error/success assumes no color blindness
- Hover states rely on color change without additional cue (icon, underline, shadow)
- Should add icon indicators: ❌ for errors, ✓ for success, ⚠️ for warnings

**Impact:**
- **Severity:** Medium (accessibility)
- **User Impact:** Color-blind users miss status information; WCAG Level A violation
- **Effort:** Low (add icon indicators, ensure shape/icon cues)

---

## Responsiveness

### 36. Auth Pages Not Responsive

**Issue:** Login and Signup pages use fixed-width card without responsive adjustments.

**Files:** `apps/web/app/login/page.tsx`, `apps/web/app/signup/page.tsx`

**Current Implementation:**
```tsx
<div className="w-full max-w-md">
  <Card className="border-0 shadow-2xl bg-white/80 backdrop-blur-sm">
```

**Problems:**
- Max-width 28rem (448px) on all screen sizes
- On mobile (320-428px), card takes nearly full width with `p-4` padding → good
- On tablet (768px+), card stays 448px centered → wastes horizontal space
- On desktop (1280px+), still 448px → looks lost in vast white space
- No responsive padding: `p-4` on all sizes

**Better Approach:**
- Mobile: Full width minus minimal padding
- Tablet: Max-width 32rem (512px)
- Desktop: Max-width 36rem (576px) or split-screen layout (illustration + form)

**Impact:**
- **Severity:** Medium
- **User Impact:** Wasted screen space on tablets/desktops, cramped on small phones
- **Effort:** Low (adjust max-width breakpoints)

---

### 37. Dashboard/Projects Header Padding Jumps

**Issue:** Header horizontal padding jumps at breakpoints creating visual shift.

**Files:** Dashboard, Projects pages

**Implementation:**
```tsx
<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
```

**Padding Values:**
- Default (<640px): 16px (1rem)
- sm (≥640px): 24px (1.5rem)
- lg (≥1024px): 32px (2rem)

**Problem:**
- 8px jump at 640px feels abrupt
- 8px jump at 1024px less noticeable but still present
- Skips `md:` breakpoint (768px)
- Content shifts horizontally when resizing window across breakpoints

**Impact:**
- **Severity:** Low
- **User Impact:** Slight visual jump during resize, minimal real-world impact
- **Effort:** Low (smooth transitions or lock to single padding value)

---

### 38. Projects Grid Breakpoint Issues

**Issue:** Grid column transitions feel awkward on tablet landscape and small laptops.

**File:** `apps/web/app/projects/page.tsx` (line 227)

**Implementation:**
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
```

**Breakpoint Behavior:**
- Mobile (<768px): 1 column → good
- Tablet (≥768px): 2 columns → borderline (768px-1023px range)
- Desktop (≥1024px): 3 columns → good

**Issues:**
- At 768px (iPad portrait), 2 columns of 336px cards with 24px gap = ~696px
- Leaves 72px margins → feels imbalanced
- At 1024px (small laptop), 3 columns may feel cramped with max-w-7xl container
- Optimal column count depends on card width, not screen width

**Better Approach:**
- Use auto-fit or auto-fill grid:
```tsx
grid-cols-[repeat(auto-fit,minmax(300px,1fr))]
```

**Impact:**
- **Severity:** Low
- **User Impact:** Awkward layouts on specific screen sizes
- **Effort:** Low (switch to auto-fit grid)

---

### 39. Mobile Navigation Missing

**Issue:** Dashboard and Projects pages have desktop-optimized header with no mobile menu.

**Files:** Dashboard, Projects pages

**Current State:**
- Header fits all elements horizontally: logo, title, user info, sign-out button
- On narrow mobile (<375px), elements overlap or wrap awkwardly
- No hamburger menu or collapsed navigation
- User name + email could be too long, causing overflow

**Testing:**
- iPhone SE (375px width): likely breaks
- Standard mobile (390-428px): probably works but tight
- Tablet: fine

**Problem:**
- No responsive strategy for narrow viewports
- Could hide user name on mobile, show only sign-out button
- Or implement hamburger menu with user profile in drawer

**Impact:**
- **Severity:** Medium
- **User Impact:** Broken layout on small phones
- **Effort:** Medium (implement mobile navigation pattern)

---

### 40. Overflow Handling Missing

**Issue:** Long text content (project names, descriptions, user names) lacks overflow handling.

**Files:** Dashboard, Projects pages

**Examples:**

**Dashboard User Name:**
```tsx
<span className="text-sm text-gray-700">
  {user?.user_metadata?.full_name || user?.email || 'User'}
</span>
```
→ No truncation; very long email could overflow

**Projects Card Title:**
```tsx
<CardTitle className="text-xl font-bold text-gray-900 ...">
  {project.name}
</CardTitle>
```
→ No line-clamp; long project name could break layout

**Projects Card Description:**
```tsx
<CardDescription className="text-gray-600 line-clamp-3 min-h-[4.5rem]">
  {project.description || 'No description provided.'}
</CardDescription>
```
→ Good: Uses `line-clamp-3` ✓

**Problem:**
- Some text truncated, others not
- No consistent truncation strategy
- Could use `truncate` (ellipsis) for single-line, `line-clamp-n` for multi-line
- Extremely long words (URLs, code snippets) could cause horizontal overflow

**Impact:**
- **Severity:** Medium
- **User Impact:** Broken layouts with long content, text escaping containers
- **Effort:** Low (add truncate/line-clamp classes everywhere)

---

## Content and Microcopy

### 41. Placeholder Text Inconsistencies

**Issue:** Input placeholder text varies in tone, specificity, and capitalization.

**Files:** Auth pages, Projects page

**Examples:**

**Login Page:**
- Email: "Enter your email"
- Password: "Enter your password"

**Signup Page:**
- Name: "Enter your full name"
- Email: "Enter your email"
- Password: "Create a strong password"
- Confirm: "Confirm your password"

**Projects Page:**
- Search: "Search projects..."
- Project name: "Enter project name"
- Description: "Enter project description"

**Issues:**
- Inconsistent capitalization: "Enter your email" vs "Enter project name"
- Inconsistent punctuation: "Search projects..." has ellipsis, others don't
- Specificity varies: "Create a strong password" (prescriptive) vs "Enter your password" (generic)

**Impact:**
- **Severity:** Low
- **User Impact:** Unprofessional polish, minor confusion
- **Effort:** Low (standardize placeholder style guide)

---

### 42. Empty State Messaging Inconsistency

**Issue:** Empty states vary in tone and helpfulness.

**File:** `apps/web/