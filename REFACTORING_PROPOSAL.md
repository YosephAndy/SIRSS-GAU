# SIRSS-GAU - Refactoring Proposal

**Date:** 2026-05-29
**Project:** Sistema Integral de Recolección de Sólidos - Gestión y Administración Urbana

---

## 1. Current Issues Identified

### 1.1 Route Groups Confusion
The current route organization uses Next.js Route Groups `(admin)`, `(auth)`, `(citizen)`, `(dashboard)`, `(driver)`, `(public)` which:
- Create overlapping authority (e.g., `(admin)/dashboard/` vs `(dashboard)/admin/`)
- Make URL structure non-obvious (groups are invisible in URLs)
- Create duplicated layouts for similar purposes

### 1.2 Feature Structure Inconsistency
Not all 14 features follow the same internal structure:
```
src/features/
├── auth/        ✓ complete
├── users/       ✓ complete
├── drivers/     ✓ complete
├── routes/      ✓ complete
├── zones/       ✓ complete
├── schedules/   ✓ complete
├── incidents/   ✓ complete
├── announcements/ ✓ complete
├── alerts/      ✓ complete
├── monitoring/  ✓ complete
├── reports/     ✓ complete
├── analytics/  ✓ complete
├── dashboard/   ⚠ confusing (has layouts, screens, widgets, navigation)
└── routing/     ✓ complete
```

### 1.3 Dashboard Feature Confusion
The `dashboard` feature contains layouts, navigation, screens, and widgets - but these are NOT dashboard-specific business logic. They're portal layouts that belong in `app/` directory.

### 1.4 Unclear Separation: API Routes vs Server Actions
- API Routes in `app/api/` for public/auth operations
- Server Actions in `src/features/*/actions/` for internal mutations
- But the criteria for choosing one over the other isn't consistently applied

### 1.5 lib/ Folder Underutilized
`lib/` contains shared utilities but could be better organized.

---

## 2. Proposed Architecture

### 2.1 Clear Folder Structure

```
sirs-sgau/
├── app/                          # Next.js App Router (UI Layer)
│   ├── (auth)/                   # Auth routes (login, register, etc.) - URL: /login, /register
│   ├── (portal)/                 # Authenticated portals (route groups for shared layouts)
│   │   ├── admin/                # Admin portal - URL: /admin/*
│   │   ├── driver/               # Driver portal - URL: /driver/*
│   │   └── citizen/              # Citizen portal - URL: /citizen/*
│   ├── public/                   # Public pages - URL: /*
│   │   ├── schedules/
│   │   ├── routes/
│   │   ├── alerts/
│   │   └── monitoring/
│   ├── api/                      # API Routes (public endpoints, webhooks, auth)
│   │   ├── auth/
│   │   ├── incidents/
│   │   ├── routes/
│   │   ├── zones/
│   │   ├── gps/
│   │   ├── announcements/
│   │   └── webhooks/
│   ├── layout.tsx
│   ├── page.tsx                  # Landing page
│   └── loading.tsx
│
├── src/
│   ├── features/                 # Business Logic (Server-first)
│   │   ├── auth/                 # Authentication & authorization
│   │   ├── users/                # User management
│   │   ├── drivers/              # Driver profiles & GPS
│   │   ├── routes/               # Route management
│   │   ├── zones/                # Zone management
│   │   ├── schedules/            # Schedule management
│   │   ├── incidents/            # Incident reporting
│   │   ├── announcements/         # Public announcements
│   │   ├── alerts/               # Alert system
│   │   ├── monitoring/           # GPS monitoring
│   │   ├── reports/              # Report generation
│   │   ├── analytics/            # Analytics & dashboards
│   │   └── routing/              # VRP optimization
│   │
│   ├── hooks/                    # Global React hooks
│   │   └── use-table-filters.ts
│   │
│   └── lib/                      # Shared utilities (singleton instances, helpers)
│       ├── prisma.ts             # Prisma client singleton
│       ├── auth.ts               # Auth helpers (getSession, requireSession, isAdmin)
│       ├── permissions.ts         # RBAC helpers
│       └── utils/
│           ├── formatters.ts      # Formatting utilities (plates, dates)
│           ├── fetcher.ts         # Fetch wrapper
│           └── validators.ts      # General validators
│
├── components/                   # Global UI components (design system)
│   ├── ui/                       # Atomic UI primitives (Button, Input, Card, etc.)
│   ├── forms/                    # Form-specific components
│   ├── tables/                   # Table components with pagination
│   ├── charts/                   # Chart components
│   ├── maps/                     # Map components (MapLibre, Leaflet)
│   ├── layout/                   # Layout components (Navbar, Footer, Sidebar)
│   └── modals/                   # Modal components
│
├── prisma/                       # Database schema & migrations
│   └── schema.prisma
│
├── types/                        # Global TypeScript types
│   └── api.ts                    # API response types
│
├── styles/                       # Global styles & themes
│   └── globals.css
│
└── public/                       # Static assets
```

### 2.2 Route Group Rationalization

**Before (Confusing):**
```
app/
├── (admin)/dashboard/alerts/
├── (admin)/dashboard/analytics/
├── (admin)/dashboard/drivers/
├── (admin)/dashboard/incidents/
├── (admin)/dashboard/reports/
├── (admin)/dashboard/routes/
├── (admin)/dashboard/schedules/
├── (admin)/dashboard/users/
├── (admin)/dashboard/zones/
├── (dashboard)/admin/schedules/
├── (driver)/dashboard/gps/
├── (driver)/dashboard/incidents/
├── (driver)/dashboard/routes/
├── (citizen)/dashboard/incidents/
├── (citizen)/dashboard/monitoring/
├── (citizen)/dashboard/schedules/
```

**After (Clear):**
```
app/
├── (auth)/
│   ├── login/page.tsx            # /login
│   ├── register/page.tsx         # /register
│   └── forgot-password/page.tsx   # /forgot-password
│
├── (portal)/                     # Shared layouts for authenticated portals
│   ├── admin/                   # Admin portal - uses AdminLayout
│   │   ├── page.tsx             # /admin (dashboard home)
│   │   ├── alerts/page.tsx
│   │   ├── analytics/page.tsx
│   │   ├── drivers/page.tsx
│   │   ├── incidents/page.tsx
│   │   ├── reports/page.tsx
│   │   ├── routes/page.tsx
│   │   ├── schedules/page.tsx
│   │   ├── users/page.tsx
│   │   └── zones/page.tsx
│   │
│   ├── driver/                   # Driver portal - uses DriverLayout
│   │   ├── page.tsx             # /driver (dashboard home)
│   │   ├── gps/page.tsx
│   │   ├── incidents/page.tsx
│   │   └── routes/page.tsx
│   │
│   └── citizen/                  # Citizen portal - uses CitizenLayout
│       ├── page.tsx             # /citizen (dashboard home)
│       ├── incidents/page.tsx
│       ├── monitoring/page.tsx
│       └── schedules/page.tsx
│
├── public/                       # Public pages - uses PublicLayout
│   ├── page.tsx                  # / (landing)
│   ├── about/page.tsx
│   ├── activities/page.tsx
│   ├── alerts/page.tsx
│   ├── announcements/
│   ├── cineforum/
│   ├── convocatoria/
│   ├── monitoring/page.tsx
│   ├── reportes/page.tsx
│   ├── routes/page.tsx
│   └── schedules/page.tsx
│
└── api/                          # API Routes (external-facing)
    ├── auth/
    │   ├── [...nextauth]/route.ts  # NextAuth handler
    │   └── register/route.ts
    ├── incidents/
    ├── routes/
    ├── zones/
    ├── gps/
    ├── announcements/
    └── webhooks/
```

### 2.3 Feature Structure Standardization

Every feature MUST follow this structure:

```
src/features/[feature-name]/
├── actions/                     # Server Actions ('use server')
│   └── *.actions.ts            # E.g., create-incident.actions.ts
├── components/                  # Feature-specific UI components
│   └── *.component.tsx
├── schemas/                     # Zod validation schemas
│   └── *.schema.ts             # E.g., incident.schema.ts
├── services/                    # Business logic (database operations)
│   └── *.service.ts            # E.g., incident.service.ts
├── types/                       # Feature-specific TypeScript types
│   └── *.types.ts
├── hooks/                       # Feature-specific hooks (if needed)
│   └── *.hook.ts
└── index.ts                     # Public exports
```

**Optional subdirectories** (only if feature needs them):
- `screens/` - Page-level components (only if not in `app/`)
- `store/` - Zustand slices (only for transient UI state)
- `maps/` - Map-specific components
- `charts/` - Chart components
- `exports/` - Export utilities (PDF, CSV, etc.)

**NOTE:** The `dashboard` feature should be REMOVED or REFACTORED:
- Move `layouts/` to `app/(portal)/admin/` etc.
- Move `screens/` to `app/(portal)/admin/` pages
- Move `widgets/` to `components/ui/` or `components/charts/`
- Move `navigation/` to `components/layout/`

### 2.4 API Routes vs Server Actions Decision Tree

```
¿La operación necesita ser pública (sin auth)?
├── YES → Usar API Route en app/api/
└── NO ↓

¿La operación viene de un cliente externo (mobile app, third-party)?
├── YES → Usar API Route en app/api/
└── NO ↓

¿La operación modifica datos desde un Server Component?
├── YES → Usar Server Action en src/features/[feature]/actions/
└── NO ↓

DEFAULT → Usar Server Action
```

### 2.5 lib/ Organization

```
lib/
├── prisma.ts                    # PrismaClient singleton (re-export from @/prisma)
├── auth.ts                      # Session helpers
│   ├── getSession()
│   ├── requireSession()
│   ├── isAdmin()
│   ├── isDriver()
│   └── isCitizen()
├── permissions.ts              # RBAC helpers
│   ├── canAccess(user, resource)
│   └── canModify(user, resource)
└── utils/
    ├── formatters.ts            # formatPlate(), formatDate(), formatTime()
    ├── fetcher.ts               # fetchWithAuth(), fetchJSON()
    └── validators.ts            # isValidEmail(), isValidPlate()
```

### 2.6 Database Schema Organization (Prisma)

Keep models grouped by domain:

```
prisma/
├── schema.prisma                # Single schema with clear model grouping
└── seed.ts                      # Database seeding
```

**Model Groups:**
1. **Auth Models:** User, Role, Session
2. **Profile Models:** DriverProfile, CitizenProfile
3. **Operational Models:** Zone, Schedule, Route, Waypoint, AssignedRoute
4. **Activity Models:** Incident, Alert, Announcement, GPSReading

---

## 3. Implementation Phases

### Phase 1: Clean Up Route Groups
1. Remove duplicate `(dashboard)` route group
2. Consolidate admin routes under `(portal)/admin/`
3. Consolidate driver routes under `(portal)/driver/`
4. Consolidate citizen routes under `(portal)/citizen/`
5. Move auth routes under `(auth)/`

### Phase 2: Standardize Features
1. Audit all 14 features for structure consistency
2. Add missing `index.ts` exports
3. Remove `dashboard` feature's layouts/widgets/navigation (move to `app/` or `components/`)
4. Ensure all features have proper `schemas/` for validation

### Phase 3: Organize lib/
1. Create `lib/utils/` for miscellaneous helpers
2. Add `lib/permissions.ts` for RBAC
3. Document all helpers with JSDoc

### Phase 4: API Route Cleanup
1. Ensure API Routes are only for public/auth operations
2. Convert internal mutations to Server Actions
3. Add proper Zod validation to all API routes

### Phase 5: Components Organization
1. Move dashboard-specific widgets to `components/charts/` or `components/ui/`
2. Ensure all components in `components/ui/` are atomic/design-system level
3. Create index files for each `components/*/` subdirectory

---

## 4. Key Principles Summary

| Principle | Implementation |
|-----------|----------------|
| **Feature-Based** | All business logic in `src/features/[name]/` |
| **Server-First** | Server Components + Server Actions preferred |
| **Clear Routes** | `(auth)/`, `(portal)/admin|driver|citizen`, `public/` |
| **Validated** | Zod schemas for all inputs |
| **Consistent** | Same folder structure across all features |
| **API for Public** | API Routes only for public/auth/external |
| **UI Components** | Global components in `components/ui/` |

---

## 5. Migration Checklist

- [ ] Consolidate route groups (remove duplicates)
- [ ] Move `(dashboard)/admin/schedules/` → `(portal)/admin/schedules/`
- [ ] Remove `dashboard` feature's non-business-logic files
- [ ] Add `index.ts` to all features
- [ ] Create `lib/utils/` and move helpers there
- [ ] Create `lib/permissions.ts`
- [ ] Audit API Routes vs Server Actions usage
- [ ] Add `schemas/index.ts` export to all features
- [ ] Document component library structure

---

## 6. File Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Components | PascalCase | `IncidentCard.tsx` |
| Services | camelCase + .service.ts | `incident.service.ts` |
| Actions | camelCase + .actions.ts | `create-incident.actions.ts` |
| Schemas | camelCase + .schema.ts | `incident.schema.ts` |
| Hooks | camelCase + .hook.ts | `use-incidents.hook.ts` |
| Types | PascalCase + .types.ts | `incident.types.ts` |
| Pages | page.tsx | `page.tsx` |
| Layouts | layout.tsx | `layout.tsx` |

---

This proposal provides a clearer, more maintainable structure while respecting the existing tech stack (Next.js 16, Prisma, next-auth, Zod) and the feature-based architecture already in place.