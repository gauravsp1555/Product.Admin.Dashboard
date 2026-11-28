# Product Admin Dashboard (Frontend Assignment)

This is a responsive Product Admin Dashboard built using Next.js (App Router), React, Tailwind CSS, and Axios. It interacts with the DummyJSON API (`https://dummyjson.com`) to authenticate and manage products.

## Getting Started

1. Clone the repository and enter the project folder:
   ```bash
   cd frontend-assignment-dashboard
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000` in your browser.

### Login Credentials
- **Username:** `emilys`
- **Password:** `emilyspass`

---

## Completed Features

1. **Login, Logout & Route Protection:** Authenticates via `POST /auth/login`, shows validation and API error messages, stores the token in `localStorage`, guards both `/` and `/products/[id]` from unauthenticated access, and prevents duplicate login submissions.
2. **Responsive Product List:** Displays product image, title, category, price, rating, and stock as a table on desktop and cards on mobile.
3. **Pagination & URL Sync:** Loads data page by page with `limit` and `skip`, renders clickable page numbers, `Previous`/`Next` buttons, a page size selector (`10`, `20`, `50`), and `"Showing X–Y of Z"` text. Syncs `page`, `limit`, `search`, `category`, and `sortBy` in the URL and sanitizes invalid parameters like `?page=abc` or `?page=999`.
4. **Debounced Search with Race-Condition Guard:** Debounces search input (500ms), resets to page 1 on change, and cancels in-flight requests via `AbortController` so older responses never overwrite newer results (even with `&delay=2000`).
5. **Category Filter & Sorting:** Fetches categories from `/products/categories` and supports sorting by price, rating, and title.
6. **Product Details (`/products/[id]`):** Displays product images with a thumbnail switcher, description, price, rating, and customer reviews, plus a clear not-found screen for invalid IDs.
7. **Add, Edit & Delete:** Provides a validated modal form for adding/editing products (with duplicate-submit protection) and a confirmation popup before deleting.
8. **Loading, Empty & Error States:** Shows spinners during loads, a "No products found" message with filter reset when results are empty, and error banners with a `Retry` button on failures.
9. **Shared Axios & Service Layer:** Centralizes token attachment and error handling in `utils/axios.js` and keeps all API calls in `services/auth.ts` and `services/products.ts` outside UI components.

---

## Developer Notes & Explanations

### 1. Handling Search and Category Filter Constraint
**The Problem:** The DummyJSON API does not support searching (`/products/search?q=`) and filtering by category (`/products/category/...`) simultaneously.  
**My Approach:** I made search and category filtering mutually exclusive. Typing in the search box clears the selected category, and selecting a category clears the search input (and resets to page 1). This prevents conflicting requests and keeps the UI predictable.

### 2. Handling Non-Persistent Add, Edit, and Delete Mutations
**The Problem:** DummyJSON simulates `POST /products/add`, `PUT /products/:id`, and `DELETE /products/:id` without saving changes in its database.  
**My Approach:** After the Axios mutation request succeeds, I update the dashboard's React state (`products` and `totalItems`) immediately so the user sees the created, edited, or deleted item reflected in the UI right away without reloading stale server data.

### 3. Preventing Stale Search Results & Invalid URL Breaks
- **Stale Responses:** Each query `useEffect` creates an `AbortController` and tracks an incrementing request ID, aborting any previous in-flight request whenever search/filter/page params change.
- **Invalid URLs:** Query parameters are validated before fetching (`?page=abc` falls back to `1`, invalid limits fall back to `10`, and out-of-range pages like `?page=999` clamp to `Math.ceil(total / limit)`).

### 4. Problem Faced & Fixed
During the initial login setup, checking `res.data.token` failed with valid credentials because DummyJSON returns `accessToken`. Updating the check to `data.accessToken || data.token` resolved login and token storage immediately.

### 5. Use of AI Tools
AI was used to review requirements, structure the modular `services/` and `components/` architecture, implement `AbortController`-based request cancellation alongside debouncing, and verify edge cases such as URL sanitization and form validation.
