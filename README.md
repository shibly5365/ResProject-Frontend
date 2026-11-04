# DineFlow Frontend

DineFlow is a restaurant operations and ordering platform frontend built with React. It provides role-specific experiences for diners, restaurant teams, kitchen staff, waiters, and platform administrators. The application connects to a backend API for restaurant, menu, order, and management data, and uses real-time connections for operational updates.

This repository contains the browser application. Business data and server-side authorization are provided by the configured backend; the frontend is not a standalone backend service.

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Environment Variables](#environment-variables)
- [Installation and Setup](#installation-and-setup)
- [Available Scripts](#available-scripts)
- [API Integration](#api-integration)
- [Authentication and Security](#authentication-and-security)
- [UI and Design](#ui-and-design)
- [Deployment](#deployment)
- [Future Improvements](#future-improvements)
- [Author and Repository](#author-and-repository)

## Project Overview

DineFlow brings customer ordering and restaurant operations into one role-based web application. Customers can browse a restaurant menu and manage orders, while restaurant staff use dedicated tools for service, kitchen workflows, and administration. Platform administrators have a separate area for restaurant and staff oversight.

The frontend is a single-page application built with React 19 and Vite. React Router handles navigation, route groups are loaded lazily, and Redux Toolkit manages shared state across the role-specific modules. API requests use Axios, with Socket.IO client hooks for live operational updates.

## Key Features

The source code includes the following application areas:

- **Customer ordering:** restaurant home and menu, dish details, category/search/filter controls, cart, order history and details, bills, profile, and notifications.
- **QR restaurant entry:** a customer route accepts restaurant, table, zone, and QR session information.
- **Restaurant administration:** dashboard and charts, customers, orders, menu and categories, tables, table sessions, employees, kitchen tickets, reviews, restaurant settings, checkout, and broadcast notifications.
- **Waiter workspace:** table selection, menu browsing, cart, orders, order details, profile, and table bills.
- **Kitchen display:** a dedicated kitchen screen for viewing and handling kitchen orders.
- **Platform administration:** dashboard, restaurant management, restaurant staff management, and customer management.
- **Authentication interfaces:** customer registration and OTP verification, customer login, restaurant staff login, and super-admin login.
- **Real-time operations:** Socket.IO hooks are present for administrator, waiter, and kitchen workflows.
- **Notifications and uploads:** Firebase Cloud Messaging support is configured for browser notifications; restaurant menu image upload uses Cloudinary configuration.
- **Payment interfaces:** customer UPI and card screens are explicitly presented in the UI as demo simulations, with no real charge. Waiter order details also request a payment QR from the backend (the UI identifies this as a Razorpay QR flow). Payment processing and merchant configuration depend on the backend.

## Technology Stack

| Area                         | Technologies                                              |
| ---------------------------- | --------------------------------------------------------- |
| UI                           | React 19, JavaScript (ES modules and JSX)                 |
| Build and development        | Vite 7, `@vitejs/plugin-react`                            |
| Routing                      | React Router DOM 7                                        |
| Shared state                 | Redux Toolkit and React Redux                             |
| HTTP                         | Axios                                                     |
| Real-time                    | Socket.IO Client                                          |
| Forms and validation         | Formik, Yup                                               |
| Styling                      | Tailwind CSS 3, PostCSS, Autoprefixer, project CSS        |
| Charts                       | Chart.js, react-chartjs-2, Recharts                       |
| Authentication and messaging | Firebase Web SDK, `jwt-decode`                            |
| Icons and interaction        | Lucide React, React Icons, Framer Motion, React Hot Toast |
| Utilities                    | `browser-image-compression`, `qrcode`, `uuid`             |

## Project Architecture

The application source is under `src/` and organized by shared infrastructure and user role:

| Path                                                              | Responsibility                                                                           |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `src/main.jsx`, `src/App.jsx`                                     | Browser entry point, Redux provider, router, and application bootstrap                   |
| `src/routes/`                                                     | Route definitions, guest-only routes, and authenticated role guards                      |
| `src/modules/auth/`                                               | Login, registration, and OTP verification pages                                          |
| `src/modules/customer/`                                           | Customer pages, layout, menu and home components, and customer ordering flows            |
| `src/modules/admin/`                                              | Restaurant administration pages, layouts, dashboard components, charts, and socket hooks |
| `src/modules/waiter/`                                             | Waiter pages, layout, and real-time hooks                                                |
| `src/modules/kitchen/`                                            | Kitchen display and order components                                                     |
| `src/modules/superAdmin/`                                         | Platform administration pages, layout, and dashboard components                          |
| `src/common/`                                                     | Landing page, shared notifications, and not-found page                                   |
| `src/components/`, `src/hooks/`, `src/utils/`, `src/validations/` | Reusable UI, shared hooks, helper functions, constants, and form schemas                 |
| `src/api/`                                                        | Shared Axios clients and request/response interceptors                                   |
| `src/store/`                                                      | Redux store, typed-style hooks, selectors, and feature slices                            |
| `src/firebase/`                                                   | Firebase initialization, phone authentication support, and messaging setup               |
| `src/assets/`                                                     | Application logo, favicon, and other bundled assets                                      |

`AppRoutes.jsx` groups pages under customer, waiter, kitchen, restaurant-admin, and super-admin access checks. The main role-based pages and layouts are loaded with React lazy imports and displayed through a shared loading fallback. Redux slices are organized by feature and role, including authentication, orders, menus, tables, kitchen tickets, notifications, and dashboard data.

## Environment Variables

Vite exposes variables prefixed with `VITE_` to browser code. Treat every value supplied this way as visible to users of the built application. Do not put private server credentials, passwords, or secret API keys in frontend environment variables.

The repository's `.env.example` declares these variable names:

| Variable                            | Purpose                                                                     | Required                            |
| ----------------------------------- | --------------------------------------------------------------------------- | ----------------------------------- |
| `VITE_API_URL`                      | Base URL for the backend API and real-time service configuration            | Yes                                 |
| `VITE_CLOUDINARY_URL`               | Cloudinary image upload endpoint/configuration used by menu management      | If menu image uploads are used      |
| `VITE_CLOUDINARY_UPLOAD_PRESET`     | Cloudinary upload preset used by menu image management                      | If menu image uploads are used      |
| `VITE_FIREBASE_API_KEY`             | Firebase project configuration used by browser authentication and messaging | For Firebase features               |
| `VITE_FIREBASE_AUTH_DOMAIN`         | Firebase authentication domain                                              | For Firebase features               |
| `VITE_FIREBASE_PROJECT_ID`          | Firebase project identifier                                                 | For Firebase features               |
| `VITE_FIREBASE_STORAGE_BUCKET`      | Firebase storage bucket configuration                                       | For Firebase features               |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase Cloud Messaging sender configuration                               | For Firebase messaging              |
| `VITE_FIREBASE_APP_ID`              | Firebase web app identifier                                                 | For Firebase features               |
| `VITE_FIREBASE_MEASUREMENT_ID`      | Firebase measurement configuration                                          | If enabled for the Firebase project |
| `VITE_FIREBASE_VAPID_KEY`           | Web Push key used when requesting a messaging token                         | For browser push notifications      |

To configure a local environment, copy `.env.example` to `.env` and fill in values for the services you use. Configure the same variable names in your deployment environment before building. Use service-specific development projects and restrict browser-facing Firebase and Cloudinary configuration according to their providers' guidance.

The project `.gitignore` already excludes `.env`, `.env.development`, `.env.production`, and `*.local`. Keep local environment files out of commits and check `git status` before pushing. If a credential is exposed, revoke or rotate it immediately and update the affected environment. Values in the example file are placeholders; use your own project configuration.

## Installation and Setup

### Prerequisites

- Node.js and npm (a Node.js release supported by the installed Vite version)
- Access to a compatible DineFlow backend for application data and authenticated workflows
- Firebase and Cloudinary project configuration if using those integrations

### Run locally

```bash
git clone https://github.com/shibly5365/ResProject-Frontend.git
cd ResProject-Frontend
npm install
```

Create `.env` from `.env.example`, then set the required values for the backend and any integrations you intend to use. Start the Vite development server:

```bash
npm run dev
```

Vite prints the local address in the terminal. Create a production build with `npm run build`; to serve that build locally, run `npm run preview`.

## Available Scripts

| Command           | Description                                                   |
| ----------------- | ------------------------------------------------------------- |
| `npm run dev`     | Start the Vite development server with hot module replacement |
| `npm run build`   | Build the application for production                          |
| `npm run preview` | Serve the production build locally for preview                |
| `npm run lint`    | Run ESLint over the project                                   |

## API Integration

`src/api/axiosClient.js` defines shared Axios clients using `VITE_API_URL`. Requests include credentials so the browser can send the backend's HttpOnly refresh cookie. When an access token is available in Redux state, the client adds it as a Bearer authorization header. It can also attach the current user and restaurant identifiers as request headers, using QR session restaurant details where available.

The response interceptor handles an unauthorized response by attempting the refresh-token endpoint, updating the access token in Redux, and retrying queued requests. If refreshing fails, it clears authentication state and returns the user to the landing route. Feature-specific Redux slices organize API operations by domain; Socket.IO hooks provide live updates for kitchen, waiter, and restaurant-admin experiences.

The frontend requires a backend API compatible with these requests and its authentication/session behavior. Configure its address locally through `VITE_API_URL`; do not put private backend credentials in the frontend.

## Authentication and Security

The UI provides customer login, registration and OTP verification, staff login, and super-admin login. Customer phone authentication and mobile-number verification use Firebase Authentication; application sessions and role data are coordinated with the backend.

`ProtectedRoute` checks authentication state and the user's role before rendering customer, waiter, kitchen, restaurant-admin, and super-admin routes. Guest routes redirect already authenticated users to the area for their role. Access tokens are kept in Redux memory and refresh requests rely on credentials sent by the browser; a small local-storage session flag is also used during session restoration. Route guards provide frontend navigation control, while the backend must enforce authorization for protected data and actions.

Do not commit environment files or place server-side secrets in `VITE_` variables. Browser Firebase configuration is used by the client and should be restricted through Firebase project settings; it is not a substitute for backend access controls.

## UI and Design

The interface uses Tailwind CSS with shared colors, typography, and dark-mode support. Layouts and navigation are tailored to each role, with reusable buttons, loading and error states, dashboards, charts, menu cards, and mobile navigation. Route-level lazy loading uses a common loading screen, and toast notifications provide short feedback for user actions. The document also loads Inter and other display fonts from Google Fonts.

## Deployment

The project defines a Vite production build (`npm run build`) and includes a `vercel.json` rewrite that sends incoming paths to `index.html` for client-side routing. This supports deployment as a static single-page app on Vercel. Set the required `VITE_` variables in the deployment environment before building; Vite embeds those values in the output, so only browser-safe configuration belongs there.

No separate deployment pipeline or hosting configuration is defined in this repository. For another static host, configure it to serve `index.html` for application routes and provide the same build-time environment variables.

## Future Improvements

Potential follow-up work could include documenting a backend-compatible local development profile, adding automated frontend tests, and providing a deployment guide for additional hosting providers. These are suggestions and are not described as existing functionality.

## Author and Repository

Repository: [shibly5365/ResProject-Frontend](https://github.com/shibly5365/ResProject-Frontend)
