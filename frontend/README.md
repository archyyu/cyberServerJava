# Cyber Cafe Management System - Frontend

This directory contains the Angular frontend application for the Cyber Cafe Management System.

## Quick Start

To run the frontend:

```bash
cd cyber-cafe-client
npm install
npm start
```

The application will be available at `http://localhost:3000`

## Requirements

- Backend must be running at `http://localhost:18000`
- Node.js 18+
- Angular CLI 17+

## Project Structure

```
frontend/
└── cyber-cafe-client/
    ├── src/
    │   ├── app/
    │   │   ├── core/
    │   │   │   ├── services/
    │   │   │   │   ├── api.service.ts      # API client
    │   │   │   │   └── auth.service.ts     # Authentication
    │   │   │   ├── guards/
    │   │   │   │   └── auth.guard.ts        # Route guard
    │   │   │   ├── interceptors/
    │   │   │   │   ├── auth.interceptor.ts  # JWT interceptor
    │   │   │   │   └── error.interceptor.ts # Error handling
    │   │   │   └── models/
    │   │   │       ├── user.model.ts
    │   │   │       ├── member.model.ts
    │   │   │       ├── online.model.ts
    │   │   │       └── machine.model.ts
    │   │   ├── features/
    │   │   │   ├── auth/
    │   │   │   │   ├── auth.routes.ts
    │   │   │   │   └── login/
    │   │   │   │       └── login.component.ts
    │   │   │   ├── dashboard/
    │   │   │   │   ├── dashboard.routes.ts
    │   │   │   │   └── dashboard/
    │   │   │   │       └── dashboard.component.ts
    │   │   │   ├── members/
    │   │   │   │   ├── members.routes.ts
    │   │   │   │   ├── member-list/
    │   │   │   │   │   └── member-list.component.ts
    │   │   │   │   ├── member-detail/
    │   │   │   │   │   └── member-detail.component.ts
    │   │   │   │   └── member-edit/
    │   │   │   │       └── member-edit.component.ts
    │   │   │   ├── machines/
    │   │   │   │   ├── machines.routes.ts
    │   │   │   │   └── machine-list/
    │   │   │   │       └── machine-list.component.ts
    │   │   │   ├── online/
    │   │   │   │   ├── online.routes.ts
    │   │   │   │   └── online-users/
    │   │   │   │       └── online-users.component.ts
    │   │   │   ├── billing/
    │   │   │   │   ├── billing.routes.ts
    │   │   │   │   └── billing-list/
    │   │   │   │       └── billing-list.component.ts
    │   │   │   └── settings/
    │   │   │       ├── settings.routes.ts
    │   │   │       └── settings/
    │   │   │           └── settings.component.ts
    │   │   ├── layout/
    │   │   │   └── layout.component.ts
    │   │   ├── shared/
    │   │   │   └── components/
    │   │   │       └── confirmation-dialog/
    │   │   │           └── confirmation-dialog.component.ts
    │   │   ├── app.component.ts
    │   │   ├── app.config.ts
    │   │   └── app.routes.ts
    │   ├── styles.scss
    │   ├── main.ts
    │   └── index.html
    ├── angular.json
    ├── package.json
    ├── tsconfig.json
    └── README.md
```

## Features Implemented

### ✅ Core Functionality
- Authentication (login/logout)
- JWT token management
- API client with interceptors
- Error handling
- Route guards

### ✅ Pages
- Login page
- Dashboard with statistics
- Online users list
- Member list with search
- Machine list
- Billing records
- Settings page

### ✅ Components
- Layout with sidebar navigation
- Confirmation dialog
- Responsive tables
- Loading states
- Error states
- Empty states

## Backend Integration

The frontend connects to the Spring Boot backend at `http://localhost:18000/api/v1`

All API endpoints are defined in `src/app/core/services/api.service.ts`

## Technology Stack

- **Framework**: Angular 17
- **UI Library**: Angular Material
- **State Management**: Signals (Angular 17+)
- **Forms**: Reactive Forms
- **HTTP**: Angular HttpClient
- **Routing**: Angular Router
- **Styling**: SCSS

## Responsive Design

The application is fully responsive and works on:
- Desktop (1024px+)
- Tablet (768px - 1024px)
- Mobile (< 768px)

## Next Steps

To complete the frontend:

1. **Install dependencies**: `cd cyber-cafe-client && npm install`
2. **Start development server**: `npm start`
3. **Test all features** with the running backend
4. **Add missing pages**:
   - Member detail page
   - Member edit page
   - Billing detail page
5. **Enhance features**:
   - Real-time updates with WebSockets
   - More detailed reports
   - Export functionality
   - Advanced filtering

## Running Both Frontend and Backend

1. Start the backend:
```bash
cd /Users/jiangpengyu/projects/cyberServerJava
mvn spring-boot:run
```

2. In another terminal, start the frontend:
```bash
cd /Users/jiangpengyu/projects/cyberServerJava/frontend/cyber-cafe-client
npm start
```

3. Open `http://localhost:3000` in your browser

## Default Credentials

For testing, use:
- **Netbar ID (GID)**: 1
- **Username**: (see backend database)
- **Password**: (see backend database)

## License

This frontend is part of the Cyber Cafe Management System.
