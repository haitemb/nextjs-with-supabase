# المسرح AI - Project Context

## 1. Project Overview
**المسرح AI** is an AI-powered platform designed to transform Arabic theatrical texts into interactive visual story experiences (visual novel style). It leverages Gemini AI to extract structured data from scripts and renders them through a custom visual engine.

## 2. Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS + Vanilla CSS
- **Database & Auth**: Supabase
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
- **Script Upload/Extraction**: Users can input/upload Arabic scripts for AI processing.
- **Visual Engine**: Interactive rendering of processed scripts.
- **Dashboard**: Management of generated plays and usage limits.
- **Profile Management**: Avatar and name updates.

## 8. Visual Play Engine Logic
The engine transforms structured JSON into a cinematic experience:
- **Input**: JSON containing `scenes`, `dialogue`, `characters`, and `settings`.
- **Rendering**:
  - `TheatreViewer`: Main container managing state.
  - `StageScene`: Handles background and character positioning.
  - `DialogueBox`: Displays spoken text with animations.
  - `SceneControls`: Navigation and replay.
- **Assets**: Dynamically matched from `public/assets/backgrounds` and `public/assets/characters`.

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
- CSS variables defined in `globals.css` for easy maintenance.
- Smooth transitions between modes (Target for optimization).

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
