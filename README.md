# PlantCare AI

PlantCare AI is a full-stack plant disease detection, scientific disease reference library, and agricultural health monitoring platform designed for growers, agronomists, greenhouse managers, and agricultural researchers.

## Key Features

- **Editorial Botanical Landing Page**: Two-column hero, platform overview, detection workflow, supported plant categories, featured disease dossiers, scientific principles, and agricultural guides.
- **Genuine AI Leaf Disease Detection**: Drag-and-drop, file browse, and mobile camera capture (`JPG`, `JPEG`, `PNG`, `WEBP` up to 10 MB) backed by server-side multimodal image analysis (`@google/genai` Interactions API). Includes non-leaf screening, binary magic-byte validation, explicit qualitative confidence levels, and zero fabricated predictions.
- **Scientific Disease Library**: Searchable, category-filterable reference database covering Fungal, Bacterial, Viral, Pest damage, Nutrient deficiencies, and Environmental stress conditions with detailed symptom, cause, treatment, and prevention dossiers.
- **Detection History**: Private, owner-scoped history with search, health status & severity filtering, sorting, report preview, inline delete confirmation (also removing the uploaded image file), and PDF downloads.
- **Real Database Analytics**: Interactive Recharts visualizations (monthly trends, healthy vs. diseased breakdown, disease category distribution, severity distribution, frequently identified diseases) with date range filters computed strictly from stored database records.
- **Branded PDF Report Generation**: Server-side PDFKit export embedding the uploaded leaf photograph, analysis metadata, qualitative evidence caveat, observable symptoms, causes, management recommendations, preventive guidance, and screening disclaimer.
- **Account Authentication & Security**: Registration, login, logout, profile management, salted `scrypt` password hashing, SHA-256 hashed session tokens, partitioned `HttpOnly; Secure; SameSite=None` cookies plus Bearer token support, origin verification on cookie mutations, owner-scoped image serving (`/api/uploads/:id`), and rate limiting.

## Technology Stack

- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS v4, React Router, Framer Motion, Recharts, Lucide React
- **Backend**: Express 4, TypeScript (`tsx` / Node 22), Multer, Zod, PDFKit, `cookie-parser`
- **Database**: Node built-in SQLite (`node:sqlite`, WAL mode, foreign keys) persisted in `./data/plantcare.db`


## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and supply your `GEMINI_API_KEY`.
   ```bash
   cp .env.example .env
   ```

3. **Run in development**
   ```bash
   npm run dev
   ```
   The Express server mounts Vite middleware and serves both the UI and `/api/*` endpoints on `http://localhost:3000`.

4. **Build and run in production**
   ```bash
   npm run build
   NODE_ENV=production npm start
   ```

## API Endpoints

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Create user account |
| `POST` | `/api/auth/login` | Public | Authenticate user |
| `POST` | `/api/auth/logout` | Public | Revoke session |
| `GET` | `/api/auth/me` | Required | Retrieve authenticated profile |
| `PATCH` | `/api/auth/profile` | Required | Update profile details |
| `POST` | `/api/auth/change-password` | Required | Change account password |
| `GET` | `/api/diseases` | Public | List/search/filter disease library |
| `GET` | `/api/diseases/:id` | Public | Retrieve disease dossier & related entries |
| `POST` | `/api/detection/analyse` | Required | Upload & analyse leaf image |
| `GET` | `/api/detection/history` | Required | Search/filter/sort user detections |
| `GET` | `/api/detection/:id` | Required | Fetch single detection report |
| `DELETE` | `/api/detection/:id` | Required | Delete record & uploaded image |
| `GET` | `/api/uploads/:id` | Required | Stream owner-only leaf photograph |
| `GET` | `/api/analytics/overview` | Required | Totals, severity distribution, top diseases |
| `GET` | `/api/analytics/disease-distribution` | Required | Counts grouped by disease category |
| `GET` | `/api/analytics/monthly-trends` | Required | Monthly healthy/diseased/uncertain counts |
| `GET` | `/api/reports/:id/pdf` | Required | Generate downloadable PDF assessment report |

## AI Reliability & Disclaimer

PlantCare AI provides preliminary visual screening only. It is **not** a substitute for certified plant pathology microscopy, laboratory PCR testing, or licensed agronomic diagnosis. Qualitative evidence levels indicate visual clarity rather than calibrated statistical accuracy. Always follow local regulatory labels before applying crop protection products.
