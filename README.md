# Cyber Cafe Management System

A modern, stateless internet cafe management system built with **Spring Boot 3** (Java 17+) and **MySQL**, featuring a **RESTful API** and an **Angular 17** frontend.

## Overview

This system manages online user sessions, billing, members, machines, areas, and member types for internet cafes. It was converted from a C# project and redesigned to follow modern software engineering principles.

### Key Design Decisions

- **Stateless Architecture**: No server-side session storage - the database is the single source of truth
- **Separation of Concerns**: Hot data (active sessions) in `online` table, cold data (completed sessions) in `online_record` table
- **Simplified Billing**: Billing table is for finance purposes only; active sessions are tracked separately

## Technology Stack

| Layer | Technology |
|-------|------------|
| **Backend** | Java 17+, Spring Boot 3.1, Spring Security, Spring Data JPA |
| **Authentication** | Stateless JWT Bearer Tokens |
| **Database** | MySQL 8+ |
| **Frontend** | Angular 17, TypeScript, RxJS, Angular Material |
| **Build** | Maven (Backend), npm (Frontend) |

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (Angular)                    │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │  Components │  │   Services  │  │      API Client     │  │
│  │   (UI)      │  │  (Logic)    │  │   (HttpClient)     │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      Backend (Spring Boot)                   │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │ Controllers │◄─┤  Services  │◄─┤   Repositories      │  │
│  │  (REST API) │  │  (Business) │  │   (JPA/Data Layer)  │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                         MySQL Database                        │
├─────────────────────────────────────────────────────────────┤
│  netbar_member      netbar_member_type    netbar_machine     │
│  netbar_area        netbar_online        netbar_online_record│
│  netbar_billing     netbar_duration_price netbar_period_price │
│  netbar_week_price  netbar_extra_price   netbar_duty         │
│  netbar_netbar      netbar_user          netbar_recharge_order│
└─────────────────────────────────────────────────────────────┘
```

## Features

### Core Features

| Feature | Description |
|---------|-------------|
| **User Authentication** | JWT-based login for cashiers and clients |
| **Session Management** | Track online users, start/stop sessions, change machines |
| **Billing** | Calculate costs based on time, period, or duration pricing |
| **Member Management** | Add, edit, search members with balances |
| **Machine Management** | Manage computers with areas, IPs, MAC addresses |
| **Area Management** | Organize machines into areas/rooms |
| **Member Type Management** | Define member types with discount percentages |

### Member Types

- Create custom member types (VIP, Regular, Student, etc.)
- Set discount percentages (0-100%) for each type
- Assign member types when creating/editing members
- Member types are used for pricing calculations

### Machine Management

- Add new machines with name, area, IP, MAC address
- Edit existing machine details
- Delete machines
- View all machines or filter by area
- Track machine status (Active/Inactive)

## API Documentation

### Base URL

```
http://localhost:18000/api/v1
```

### Authentication

All endpoints (except login) require a JWT token in the `Authorization` header:

```
Authorization: Bearer <your-token>
```

#### POST `/auth/login`

Login and receive a JWT token.

**Request:**
```json
{
  "gid": 1,
  "account": "cashier",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "userId": 1,
    "account": "cashier",
    "gid": 1
  }
}
```

### Member Types

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/cashier/member-types?gid={gid}` | List all member types |
| POST | `/cashier/member-types?gid={gid}` | Create a new member type |
| PUT | `/cashier/member-types/{typeId}?gid={gid}` | Update a member type |
| DELETE | `/cashier/member-types/{typeId}?gid={gid}` | Delete a member type |

**Member Type Request:**
```json
{
  "typeName": "VIP",
  "discount": 10
}
```

**Member Type Response:**
```json
{
  "typeId": 1,
  "typeName": "VIP",
  "discount": 10,
  "gid": 1
}
```

### Machines

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/cashier/machines?gid={gid}` | List active machines |
| GET | `/cashier/machines/all?gid={gid}` | List all machines |
| POST | `/cashier/machines?gid={gid}` | Create a new machine |
| PUT | `/cashier/machines/{machineID}?gid={gid}` | Update a machine |
| DELETE | `/cashier/machines/{machineID}?gid={gid}` | Delete a machine |

**Machine Request:**
```json
{
  "machineName": "PC-001",
  "areaId": 1,
  "mac": "00:1A:2B:3C:4D:5E",
  "ip": "192.168.1.100",
  "ipMask": "255.255.255.0"
}
```

### Members

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/cashier/members` | Search members (optional `?query=` parameter) |
| GET | `/cashier/members/{memberId}` | Get member details |
| POST | `/cashier/members` | Create a new member |
| PUT | `/cashier/members/{memberId}` | Update a member |
| GET | `/cashier/members/by-account?account={account}` | Find member by account |
| GET | `/cashier/members/by-code?contype={type}&code={code}` | Find member by code |

**Add Member Request:**
```json
{
  "account": "john_doe",
  "memberName": "John Doe",
  "password": "123456",
  "phone": "13800138000",
  "qq": "12345678",
  "sex": 1,
  "birthDay": "1990-01-01",
  "memberType": 1,
  "baseBalance": 100,
  "awardBalance": 0,
  "cashBalance": 0,
  "gid": 1
}
```

### Areas

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/cashier/areas?gid={gid}` | List all areas |
| POST | `/cashier/areas?gid={gid}` | Create a new area |
| PUT | `/cashier/areas/{areaId}?gid={gid}` | Update an area |
| DELETE | `/cashier/areas/{areaId}?gid={gid}` | Delete an area |

### Online Users

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/cashier/online-users` | List all online users |
| POST | `/cashier/online-users/stop-cost` | Stop billing for all users |
| POST | `/cashier/members/{memberId}/logoff` | Force logoff a user |
| POST | `/cashier/members/activate` | Activate a member on a machine |
| POST | `/cashier/members/login` | Member login to a machine |

## Project Structure

### Backend (`src/main/java/`)

```
com.cybercafe/
├── config/              # Configuration classes
│   └── SecurityConfig.java
├── controller/          # REST API controllers
│   ├── CashierController.java
│   ├── CashierLoginController.java
│   ├── ClientController.java
│   └── ClientLoginController.java
├── model/               # Domain entities and DTOs
│   ├── Area.java
│   ├── Machine.java
│   ├── Member.java
│   ├── MemberType.java   # NEW
│   ├── Online.java
│   └── dto/
│       ├── request/
│       │   ├── MachineRequest.java     # NEW
│       │   └── MemberTypeRequest.java  # NEW
│       └── response/
│           ├── MemberTypeResponse.java # NEW
│           └── ...
├── repository/          # JPA repositories
│   ├── AreaRepository.java
│   ├── MachineRepository.java
│   ├── MemberRepository.java
│   ├── MemberTypeRepository.java  # NEW
│   └── ...
└── service/             # Business logic
    ├── JwtService.java
    ├── MachineService.java
    ├── MemberService.java
    ├── MemberTypeService.java      # NEW
    ├── RateService.java
    ├── SurfLogicService.java
    └── UserService.java
```

### Frontend (`frontend/cyber-cafe-client/src/app/`)

```
app/
├── core/
│   ├── guards/
│   ├── interceptors/
│   ├── models/         # TypeScript interfaces
│   │   ├── machine.model.ts
│   │   ├── member.model.ts
│   │   └── member-type.model.ts   # NEW
│   └── services/
│       ├── api.service.ts        # Updated with new endpoints
│       ├── auth.service.ts
│       └── ...
├── features/
│   ├── areas/
│   │   ├── area-form-dialog/
│   │   ├── area-list/
│   │   └── areas.routes.ts
│   ├── machines/
│   │   ├── machine-form-dialog/   # NEW
│   │   ├── machine-list/          # Updated
│   │   └── machines.routes.ts
│   ├── member-types/              # NEW
│   │   ├── member-type-form-dialog/
│   │   ├── member-type-list/
│   │   └── member-types.routes.ts
│   ├── members/
│   │   ├── member-form/           # NEW
│   │   ├── member-list/           # Updated
│   │   └── members.routes.ts
│   ├── online/
│   └── settings/
├── layout/
│   └── layout.component.ts        # Updated with Member Types nav
└── shared/
    └── components/
        └── confirmation-dialog/
```

## Development

### Prerequisites

- Java 17+
- Node.js 18+
- MySQL 8+
- Maven 3.8+
- Angular CLI 17+

### Backend Setup

1. **Configure Database** (in `src/main/resources/application.properties`):
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/pos?useSSL=false
   spring.datasource.username=root
   spring.datasource.password=your-password
   ```

2. **Set JWT Secret** (in `application.properties` or environment variable):
   ```properties
   auth.secret=your-very-secure-secret-key-at-least-32-chars
   ```
   Or set environment variable:
   ```bash
   export AUTH_SECRET=your-very-secure-secret-key-at-least-32-chars
   ```

3. **Build and Run**:
   ```bash
   # Build
   mvn clean package
   
   # Run
   mvn spring-boot:run
   
   # Or run the JAR
   java -jar target/cyberServerJava-*.jar
   ```

4. **Database Initialization**:
   - The application uses `spring.jpa.hibernate.ddl-auto=update`
   - Tables will be automatically created on first run
   - For production, consider using Flyway or Liquibase

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend/cyber-cafe-client
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run development server**:
   ```bash
   ng serve
   ```
   
   The app will be available at `http://localhost:4200`

4. **Build for production**:
   ```bash
   ng build --prod
   ```

### Running Both Together

For development, run both servers:

```bash
# Terminal 1: Backend
mvn spring-boot:run

# Terminal 2: Frontend
cd frontend/cyber-cafe-client
ng serve
```

Then access the application at `http://localhost:4200`

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `AUTH_SECRET` | JWT signing secret (min 32 chars) | `dev-only-secret-change-me-0123456789abcdef` |
| `SERVER_PORT` | Backend server port | `18000` |

### Database Configuration

Edit `src/main/resources/application.properties`:

```properties
# Database
spring.datasource.url=jdbc:mysql://localhost:3306/pos?useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=

# JPA
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect
```

## Coding Principles

This project follows three core principles:

1. **Clean Code** - Follows SOLID principles and clean code practices from Robert C. Martin's book
2. **Modern Java** - Utilizes Java 17+ features:
   - Records
   - Optional
   - Stream API
   - Virtual Threads (where applicable)
   - Text Blocks
   - Pattern Matching

3. **Testing** - Code should be covered by:
   - Unit tests (JUnit 5, Mockito)
   - Integration tests
   - Functional tests

## Testing

### Backend Tests

```bash
# Run all tests
mvn test

# Run specific test class
mvn test -Dtest=MachineServiceTest
```

### Frontend Tests

```bash
cd frontend/cyber-cafe-client

# Run unit tests
ng test

# Run end-to-end tests
ng e2e
```

## Deployment

### Docker (Recommended)

Create a `Dockerfile` for the backend:

```dockerfile
FROM eclipse-temurin:17-jdk-jammy
WORKDIR /app
COPY target/cyberServerJava-*.jar app.jar
COPY src/main/resources/application.properties .
EXPOSE 18000
ENTRYPOINT ["java", "-jar", "app.jar"]
```

Build and run:

```bash
# Build JAR
mvn clean package

# Build Docker image
docker build -t cyber-cafe-backend .

# Run container
docker run -p 18000:18000 -e AUTH_SECRET=your-secret cyber-cafe-backend
```

### Production Configuration

For production, use:

```properties
# Disable auto DDL in production
spring.jpa.hibernate.ddl-auto=validate

# Use connection pooling
spring.datasource.hikari.connection-timeout=30000
spring.datasource.hikari.maximum-pool-size=20

# Enable HTTPS (configure SSL)
server.ssl.enabled=true
server.ssl.key-store=classpath:keystore.p12
server.ssl.key-store-password=changeit
server.ssl.key-store-type=PKCS12
```

## Troubleshooting

### Common Issues

1. **Database connection failed**
   - Verify MySQL is running
   - Check username/password in `application.properties`
   - Ensure the database exists: `CREATE DATABASE pos;`

2. **JWT token invalid**
   - Verify `AUTH_SECRET` is set and at least 32 characters
   - Check token hasn't expired

3. **CORS issues**
   - Ensure frontend is running on the same domain or configure CORS in `SecurityConfig.java`

4. **Frontend API calls failing**
   - Check that backend is running on port 18000
   - Verify the base URL in `api.service.ts` matches your backend URL

### Debug Mode

Enable debug logging in `application.properties`:

```properties
# Spring Boot debug
logging.level.org.springframework=DEBUG

# Hibernate SQL logging
logging.level.org.hibernate.SQL=DEBUG
logging.level.org.hibernate.type.descriptor.sql.BasicBinder=TRACE
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -am 'Add some feature'`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

## License

This project is proprietary software. All rights reserved.

## Contact

For questions or support, please contact the project maintainer.

---

**Built with love for internet cafe management** 💻☕
