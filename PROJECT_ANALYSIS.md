# Project Analysis: Product Admin Dashboard

## Project Overview
Next.js App Router Product Admin Dashboard backed by the DummyJSON REST API (`https://dummyjson.com`) using Axios and Tailwind CSS.

## Tech Stack
- **Framework:** Next.js 16.3.6 (App Router)
- **UI:** React 19.2.8, Tailwind CSS v4
- **HTTP Client:** Axios (`utils/axios.js`)
- **Language:** TypeScript + JSX (`login/page.jsx`)

## Architecture Layer Map
- `utils/axios.js` — Shared Axios instance (`baseURL: https://dummyjson.com`), auth token request interceptor, centralized error normalization & `401` redirect response interceptor.
- `types/product.ts` — Shared TypeScript types for products, details, categories, pagination, and auth.
- `services/auth.ts` — Auth API functions (`loginUser`).
- `services/products.ts` — Product & category API functions (`getProducts`, `getCategories`, `getProductById`, `createProduct`, `updateProduct`, `deleteProduct`) with `AbortSignal` support.
- `components/` — Modular UI components (`SearchFilterBar`, `ProductList`, `Pagination`, `ProductFormModal`, `DeleteConfirmModal`).
- `app/login/page.jsx` — Login page (`/login`) with credential validation and duplicate-submit protection.
- `app/page.tsx` — Protected dashboard (`/`) syncing URL params (`page`, `limit`, `search`, `category`, `sortBy`) and orchestrating product CRUD.
- `app/products/[id]/page.tsx` — Protected product details page (`/products/[id]`) with image gallery, reviews, 404 not-found handling, and retry.

## Active Features Matrix
- Auth login/logout & client-side route protection on `/` and `/products/[id]`
- Responsive product list (desktop table + mobile cards) with image, title, category, price, rating, stock
- Server-side pagination (`limit`/`skip`), page sizes (`10, 20, 50`), page numbers, Prev/Next, and `"Showing X–Y of Z"`
- Debounced search with `AbortController` race-condition protection
- Category filter (mutually exclusive with search) & sorting (price, rating, title)
- URL parameter sync with sanitization for invalid values (`?page=abc`, `?page=999`)
- Add, Edit, Delete modals with validation, confirmation popup, and local state updates
- Loading, empty, and error states with Retry actions

## Invariants & Security Rules
- Zero mock data: all auth and product data fetched from `https://dummyjson.com` via Axios.
- All API calls live in `services/`, never directly inside UI components.
- Single shared Axios setup in `utils/axios.js`.
- No React Query, SWR, or third-party table/pagination libraries.

## Recent Changes
- Refactored project into `types/`, `services/`, and `components/` to match all assignment requirements, added centralized Axios error handling, race-condition cancellation, URL param sanitization, rating display, page numbers/range text, empty/retry states, form validation, and `/products/[id]` auth guard + multi-image gallery.
