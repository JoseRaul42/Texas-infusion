# Eshu - Home Infusion Therapy Platform

A production-grade SvelteKit web application for a Texas-based home infusion therapy business. Built with TypeScript, TailwindCSS, and an MVVM-inspired architecture.

> ⚠️ **IMPORTANT DISCLAIMER**: This software is for **operational and administrative workflow purposes only**. It does NOT provide medical advice, diagnosis, treatment recommendations, or clinical decision support. All clinical decisions must be made by licensed healthcare providers following established protocols. This software facilitates documentation, scheduling, and administrative workflows only.

## Features

### Patient Portal
- Dashboard with upcoming appointments
- Profile management and intake forms
- Appointment viewing and reschedule requests
- Secure messaging with care team
- Document viewing

### Nurse Portal
- Daily route/schedule view
- Visit checklists (pre-visit, during-visit, post-visit)
- Vitals recording
- Visit status management
- Schedule overview

### Admin Portal
- Operations dashboard with key metrics
- Referral triage and management
- Patient management
- Nurse management and credential tracking
- Payer authorization tracking
- Audit logging
- Compliance center

### Epic EHR Integration (Scaffold)
- SMART on FHIR OAuth 2.0 flow
- FHIR R4 client for Patient, ServiceRequest, Appointment
- Feature-flagged integration
- Token management and refresh

## Architecture

This project follows an **MVVM-inspired architecture**:

```
src/
├── lib/
│   ├── components/       # Reusable UI components
│   ├── models/           # TypeScript types and interfaces
│   ├── viewmodels/       # State management and form logic
│   ├── services/         # Business logic and operations
│   ├── repositories/     # Data access layer
│   │   ├── interfaces.ts # Repository contracts
│   │   ├── inmemory/     # In-memory implementations
│   │   └── postgres/     # Drizzle ORM implementations
│   └── utils/            # Utilities (crypto, dates, env, validators)
└── routes/               # SvelteKit file-based routing
```

### Key Principles

1. **Views** (Svelte components) contain only presentation logic
2. **ViewModels** manage form state and UI orchestration
3. **Services** encapsulate business logic and workflows
4. **Repositories** abstract data access with swappable adapters

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm 9+
- (Optional) PostgreSQL 15+ for production database

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd Eshu

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Start development server
npm run dev
```

### Demo Credentials

The in-memory adapter comes pre-seeded with demo users:

| Role    | Email                  | Password    |
|---------|------------------------|-------------|
| Admin   | admin@example.com      | password123 |
| Nurse   | nurse@example.com      | password123 |
| Patient | patient@example.com    | password123 |

### Reset Demo Data

In development mode, visit `/dev/reset` to reset all in-memory data to initial state.

## Environment Variables

```bash
# Application
APP_BASE_URL=http://localhost:5173
SESSION_SECRET=change_me_to_a_secure_random_string_at_least_32_chars
NODE_ENV=development

# Database (optional - app runs with InMemory adapter if not set)
DATABASE_URL=postgres://user:pass@localhost:5432/infusion

# Feature Flags
FEATURE_POSTGRES=false
FEATURE_EPIC=false
FEATURE_PATIENT_REGISTRATION=false

# Epic SMART on FHIR Integration (required if FEATURE_EPIC=true)
EPIC_CLIENT_ID=your_epic_client_id
EPIC_REDIRECT_URI=http://localhost:5173/auth/epic/callback
EPIC_ISSUER=https://fhir.epic.com/interconnect-fhir-oauth/oauth2
EPIC_SCOPES=launch/patient openid fhirUser patient/*.read
EPIC_PRIVATE_JWKS_JSON=  # JSON Web Key Set for backend services auth
```

## Database Setup (PostgreSQL)

### Enable Postgres

1. Set `DATABASE_URL` in your `.env` file
2. Set `FEATURE_POSTGRES=true` (or just set DATABASE_URL - it auto-enables)

### Run Migrations

```bash
# Generate migration from schema
npm run db:generate

# Run migrations
npm run db:migrate

# Open Drizzle Studio (database GUI)
npm run db:studio
```

### Drizzle Schema

The database schema is defined in `src/lib/repositories/postgres/schema.ts` and includes:

- `auth_users` - Authentication and user profiles
- `sessions` - Session management
- `patients` - Patient demographic data
- `nurses` - Nurse profiles and credentials
- `referrals` - Referral intake and triage
- `visits` - Visit scheduling and documentation
- `audit_events` - Audit trail for compliance
- `epic_tokens` - Epic OAuth token storage
- `messages` - Secure messaging
- `policies` - Compliance policies
- `staff_attestations` - Policy acknowledgments
- `authorizations` - Payer authorizations

## Epic FHIR Integration

### Enable Epic Integration

1. Register your application in [Epic App Orchard](https://appmarket.epic.com/)
2. Set the following environment variables:
   - `FEATURE_EPIC=true`
   - `EPIC_CLIENT_ID`
   - `EPIC_REDIRECT_URI`
   - `EPIC_ISSUER`
   - `EPIC_SCOPES`
3. For backend services, provide `EPIC_PRIVATE_JWKS_JSON` with your JWKS

### Supported FHIR Resources

- **Patient** - Read patient demographics
- **ServiceRequest** - Read infusion orders
- **Appointment** - Read scheduled appointments

### OAuth Flow

1. Admin initiates connection at `/integrations/epic`
2. Redirect to Epic authorization server
3. Callback at `/auth/epic/callback` exchanges code for tokens
4. Tokens stored securely in database
5. FHIR client uses tokens for API access

## Testing

### End-to-End Tests (Playwright)

```bash
# Run all e2e tests
npm run test

# Run tests with UI
npm run test:ui

# Run specific test file
npx playwright test e2e/demo.test.ts
```

### Test Coverage

- Marketing pages load
- Referral submission flow
- Authentication (login/logout)
- Portal access and RBAC protection
- Admin, nurse, and patient workflows

## Security Considerations

### Authentication
- Session-based authentication with secure cookies
- bcrypt password hashing (12 rounds)
- CSRF protection via SvelteKit form actions
- Session expiry (24 hours by default)

### Authorization (RBAC)
- Role-based access control (Patient, Nurse, Admin, Referrer)
- Server-side route protection in `hooks.server.ts`
- API endpoint protection in form actions

### Data Protection
- Input validation with Zod schemas
- Prepared statements via Drizzle ORM
- HIPAA-compliant audit logging
- Secure session management

### Recommendations for Production
1. Enable HTTPS/TLS
2. Set strong `SESSION_SECRET`
3. Configure proper CORS headers
4. Implement rate limiting
5. Enable database connection pooling
6. Set up proper logging and monitoring
7. Regular security audits

## Texas Compliance Notes

This application is designed for Texas-based operations and considers:

- Texas Board of Nursing requirements for RN/LVN licenses
- Texas HIPAA implementation requirements
- Texas-specific payer authorization workflows

**Compliance Placeholders:**
- License verification integration (placeholder)
- State reporting (placeholder)
- Payer EDI integration (placeholder)

## Development

### Scripts

```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
npm run test         # Run e2e tests
npm run lint         # Run ESLint
npm run format       # Format with Prettier
npm run check        # Type-check with svelte-check
npm run db:generate  # Generate Drizzle migrations
npm run db:migrate   # Run database migrations
npm run db:studio    # Open Drizzle Studio
```

### Code Style

- TypeScript strict mode
- ESLint with recommended rules
- Prettier for formatting
- Svelte 5 runes syntax

### Adding New Features

1. Define types in `src/lib/models/types.ts`
2. Add Zod validators in `src/lib/utils/validators.ts`
3. Create/update repository interfaces and implementations
4. Add service layer logic
5. Create ViewModel if needed for complex forms
6. Build route with `+page.svelte` and `+page.server.ts`
7. Add e2e tests

## Project Structure

```
Eshu/
├── e2e/                    # Playwright e2e tests
├── src/
│   ├── lib/
│   │   ├── assets/         # Static assets (favicon, etc.)
│   │   ├── components/     # Reusable Svelte components
│   │   │   ├── Alert.svelte
│   │   │   ├── Badge.svelte
│   │   │   ├── Button.svelte
│   │   │   ├── Card.svelte
│   │   │   ├── Checkbox.svelte
│   │   │   ├── Input.svelte
│   │   │   ├── Modal.svelte
│   │   │   ├── Select.svelte
│   │   │   ├── Textarea.svelte
│   │   │   └── index.ts
│   │   ├── models/         # Type definitions
│   │   │   └── types.ts
│   │   ├── repositories/   # Data access layer
│   │   │   ├── interfaces.ts
│   │   │   ├── inmemory/
│   │   │   ├── postgres/
│   │   │   └── repoFactory.ts
│   │   ├── services/       # Business logic
│   │   │   ├── audit.service.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── messaging.service.ts
│   │   │   ├── referral.service.ts
│   │   │   ├── scheduling.service.ts
│   │   │   └── epic/
│   │   │       ├── epicAuth.service.ts
│   │   │       └── fhirClient.service.ts
│   │   ├── utils/          # Utility functions
│   │   │   ├── crypto.ts
│   │   │   ├── dates.ts
│   │   │   ├── env.ts
│   │   │   └── validators.ts
│   │   └── viewmodels/     # Form state management
│   │       ├── adminReferrals.vm.ts
│   │       ├── nurseVisits.vm.ts
│   │       ├── patientIntake.vm.ts
│   │       └── referralIntake.vm.ts
│   └── routes/             # SvelteKit routes
│       ├── +layout.svelte  # Root layout
│       ├── +page.svelte    # Homepage
│       ├── app/            # Protected portals
│       │   ├── admin/
│       │   ├── nurse/
│       │   └── patient/
│       ├── auth/           # OAuth routes
│       ├── login/
│       ├── logout/
│       ├── referrals/      # Public referral form
│       ├── integrations/   # Integration pages
│       └── [marketing]/    # Marketing pages
├── static/                 # Static files
├── .env.example
├── drizzle.config.ts
├── package.json
├── playwright.config.ts
├── svelte.config.js
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

## License

Private - All rights reserved.

---

Built with ❤️ for Texas home infusion providers.
