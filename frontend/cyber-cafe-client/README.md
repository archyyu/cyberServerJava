# Cyber Cafe Client - Angular Frontend

This is the Angular frontend for the Cyber Cafe Management System. It provides a modern, responsive UI for managing cyber cafe operations.

## Prerequisites

- Node.js 18+ 
- npm or yarn
- Angular CLI 17+

## Installation

1. Navigate to the frontend directory:
```bash
cd frontend/cyber-cafe-client
```

2. Install dependencies:
```bash
npm install
```

## Running the Application

### Development mode
```bash
npm start
```

This will start the development server on `http://localhost:3000` with hot reloading.

### Production build
```bash
npm run build
```

The production build will be output to the `dist/cyber-cafe-client` directory.

### Testing

```bash
npm test -- --watch=false
```

Tests use Chrome Headless. If Chrome is not on your PATH, set `CHROME_BIN` to its executable path first.

## Configuration

### Backend API

The frontend connects to the backend API at `http://localhost:18000/api/v1`. To change this:

1. Edit `src/app/core/services/api.service.ts`
2. Update the `API_BASE_URL` constant

### Environment Variables

Create a `src/environments/environment.ts` file for development:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:18000/api/v1'
};
```

And `src/environments/environment.prod.ts` for production:

```typescript
export const environment = {
  production: true,
  apiUrl: 'http://your-production-api:18000/api/v1'
};
```

## Project Structure

```
src/app/
├── core/
│   ├── services/          # API and auth services
│   ├── guards/           # Route guards
│   ├── interceptors/     # HTTP interceptors
│   └── models/           # TypeScript interfaces
├── features/
│   ├── auth/             # Authentication (login)
│   ├── dashboard/        # Dashboard with statistics
│   ├── members/          # Member management
│   ├── machines/         # Machine management
│   ├── online/           # Online users management
│   ├── billing/          # Billing and reports
│   └── settings/         # Settings and profile
├── layout/               # Layout components
├── shared/               # Shared components, directives, pipes
└── app.component.ts       # Root component
```

## Features

### Authentication
- Cashier login with JWT token
- Token stored in localStorage
- Automatic token injection in API requests
- Auto-logout on 401 errors

### Dashboard
- Online users count
- Total members count
- Total machines count
- Today's revenue

### Online Users Management
- List all online users
- View user details
- Force logoff users
- Stop all cost calculation
- Real-time status updates

### Member Management
- List all members with search
- View member details
- Add new members
- Edit existing members
- Charge member balances
- Activate members
- Force logoff members

### Machine Management
- List all machines
- View by area
- Machine status (active/inactive)

### Area Management
- List and search areas with active machine counts
- Create and edit area names and numeric room types
- Delete unused areas after confirmation
- Prevent deletion when machines or active sessions are assigned
- Responsive desktop table and mobile card layout

### Billing
- View billing records
- Filter by date
- View total costs

### Settings
- View profile information
- Change password
- System information

## API Endpoints Used

### Authentication
- `POST /api/v1/auth/login` - Cashier login

### Online Users
- `GET /api/v1/cashier/online-users` - List online users
- `POST /api/v1/cashier/online-users/stop-cost` - Stop all cost
- `POST /api/v1/cashier/members/{id}/logoff` - Force logoff user

### Members
- `GET /api/v1/cashier/members` - List/search members
- `GET /api/v1/cashier/members/{id}` - Get member by ID
- `POST /api/v1/cashier/members` - Add member
- `PUT /api/v1/cashier/members/{id}` - Update member
- `POST /api/v1/cashier/members/{id}/charge` - Charge member
- `POST /api/v1/cashier/members/{id}/sync` - Sync member
- `POST /api/v1/cashier/members/activate` - Activate member

### Machines and Areas
- `GET /api/v1/cashier/machines` - List active machines
- `GET /api/v1/cashier/areas` - List areas
- `POST /api/v1/cashier/areas` - Create an area
- `PUT /api/v1/cashier/areas/{id}` - Update an area
- `DELETE /api/v1/cashier/areas/{id}` - Delete an unused area

### Client Endpoints
- `POST /api/v1/client/heartbeat` - PC heartbeat
- `POST /api/v1/client/login` - PC login
- `GET /api/v1/client/users/{id}` - Get user info
- `POST /api/v1/client/logoff` - Logoff user

## UI Components

- **Angular Material** - UI component library
- **Flex Layout** - Responsive layout
- **Reactive Forms** - Form handling
- **Router** - Navigation

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Security

- JWT tokens stored in localStorage
- Automatic token injection in API requests
- Auto-logout on authentication errors
- Input validation on forms

## License

This project is part of the Cyber Cafe Management System.
