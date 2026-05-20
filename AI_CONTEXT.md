# المسرح AI - Project Context

## 1. Project Overview
**المسرح AI** is an AI-powered platform designed to transform Arabic theatrical texts into interactive visual story experiences (visual novel style). It leverages Gemini AI to extract structured data from scripts and renders them through a custom visual engine.

## 2. Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS + Vanilla CSS
- **Animations**: Framer Motion
- **Database, Auth & Storage**: Supabase
- **AI**: Google Gemini AI (via `gemini-service.ts`)
- **Fonts**: Cairo (subsets: ["arabic"])
- **Icons**: Lucide React
- **Theme**: `next-themes` (Dark/Light mode)

## 3. App Architecture
- **Client/Server**: Hybrid architecture using Next.js Server Components for data fetching and Client Components for interactivity.
- **Data Flow**: Supabase handles authentication and persistence. Gemini AI processes text extraction on the server/client via API routes or direct services.
- **RTL Support**: Core UI is designed with Arabic RTL support using `dir="rtl"` on main containers.

## 4. Folder Structure
- `app/`: Next.js App Router pages and layouts.
- `components/`: UI components, grouped by feature (e.g., `theatre/` for the visual engine).
- `lib/`: Core logic, services, and utilities.
  - `supabase/`: Database clients and query functions (`db.ts`).
  - `gemini-service.ts`: Integration with Gemini API.
  - `extraction-service.ts`: Logic for parsing play scripts.
- `public/assets/`: Static assets for the visual engine (backgrounds, characters).
- `supabase/`: (Placeholder for migrations/seed data).
- `types/`: TypeScript type definitions.

## 5. Authentication Flow
- **Provider**: Supabase Auth (OTP/Password).
- **Signup**: Creates a row in `profiles` and `usage_limits` via a database trigger.
- **Identity**: `profiles.name` is the source of truth for display names.
- **Protected Routes**: Handled via middleware or server-side checks in `app/protected/` or `app/dashboard/`.

## 6. Supabase Schema
- **`profiles`**: `id`, `name`, `email`, `avatar_url`, `created_at`.
- **`usage_limits`**: `id`, `user_id`, `remaining_generations`, `created_at`.
- **`plays`**: `id`, `user_id`, `title`, `content`, `generated_json`, `created_at`.

## 7. Main Features
- **Script Upload/Extraction Pipeline**: Robust server-side pipeline handling `.txt`, `.docx`, and `.pdf` files with Arabic text validation, OCR fallback, and structured Gemini JSON generation.
- **Visual Engine**: Interactive cinematic rendering of processed scripts.
- **Dashboard**: Management of generated plays and usage limits.
- **Profile Management**: Custom Avatar uploads (via Supabase Storage) and name updates.

## 8. Visual Play Engine Logic
The engine transforms structured JSON into an immersive cinematic experience using Framer Motion:
- **Input**: JSON containing `scenes`, `dialogue`, `characters`, and `settings`.
- **Rendering**:
  - `TheatreViewer`: Fullscreen immersive container managing state.
  - `StageScene`: Cinematic background scaling, character positioning, parallax depth, and magic visual effects.
  - `DialogueBox`: Glassmorphism panel displaying spoken text with typing animations.
  - `SceneControls`: Navigation and replay.
- **Assets & Performance**: Intelligent asset preloading, strategic memoization, and dynamically matched sprites from `public/assets`.

## 9. Current UI Direction
- **Style**: Modern, premium "Dark Mode" focus (though supports Light mode).
- **Aesthetics**: Glassmorphism, golden accents (`#D4AF37`), high-contrast typography.
- **Responsiveness**: Fully responsive layouts for mobile and desktop.

## 10. Arabic RTL Support
- Consistent use of `dir="rtl"`.
- Cairo font for professional Arabic typography.
- Mirrored UI components for natural RTL flow.

## 11. Theme System
- Integrated via `next-themes`.
- CSS variables defined in `globals.css` for full Light/Dark mode theming.
- Smooth transitions between modes with unified CSS token design.

## 12. Important Conventions
- **Data Fetching**: Use `lib/supabase/db.ts` for database interactions.
- **Naming**: `profiles.name` is the source of truth.
- **UI**: Adhere to the established golden/dark aesthetic.

## 13. Things That Should NOT Be Rewritten
- Core visual engine architecture (optimize, don't rebuild).
- Supabase integration and auth flow logic.
- Database schema and trigger logic.

## 14. Current Limitations
- Asset matching is semi-static.
- Transition smoothness in the visual engine can be improved.
- Potential redundant data fetching in some components.

## 15. Future Roadmap
- Improved asset generation/matching.
- Enhanced dialogue animations.
- More granular usage tracking.
- Advanced scene transition effects.
