# DevHub — Team API and Bug Manager Platform

> A collaborative workspace for developer teams to document APIs, test endpoints live, track bugs, and manage environment variables — all in one place.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Role-Based Access Control](#role-based-access-control)
- [Database Schema](#database-schema)
- [Screenshots](#screenshots)
- [Contributors](#contributors)

---

## Overview

DevHub is a full-stack web application built for developer teams. Instead of juggling multiple tools like Postman, Jira, Notion, and scattered `.env` files — DevHub brings everything into one private, team-based workspace.

**Problem:** Dev teams waste time switching between tools and sharing sensitive configuration insecurely.

**Solution:** A single platform where teams can document their APIs, test them live, report and track bugs, and manage environment variables — with role-based access control ensuring the right people see the right things.

---

## Features

- **Team Management** — Create teams, invite members via email, assign roles
- **API Documentation** — Organise REST endpoints into collections with method, URL, headers, and request/response samples
- **Live API Tester** — Send real HTTP requests through the backend proxy and see status, body, and response time
- **Request Log History** — Full audit trail of every API test with timestamps, request body, and response body
- **Bug Tracker** — Kanban board (Open → In Progress → Resolved) with severity levels and team assignment
- **Environment Variable Manager** — Store key-value configs per environment (Dev/Staging/Production) with secret masking by role

---

## Tech Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | 18.x | UI framework |
| Vite | 5.x | Build tool |
| React Router DOM | 6.x | Client-side routing |
| Tailwind CSS | 3.x | Utility-first styling |
| Axios | 1.x | HTTP client |
| Sonner | Latest | Toast notifications |
| Lucide React | Latest | Icons |

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Spring Boot | 3.2.11 | REST API framework |
| Spring Security | 6.x | Authentication & authorisation |
| Spring Data JPA | 3.x | ORM layer |
| PostgreSQL Driver | Latest | Database connectivity |
| JJWT | 0.11.5 | JWT generation & validation |
| Lombok | Latest | Boilerplate reduction |
| Java | 17 LTS | Runtime |
| Maven | 3.x | Build tool |

### Database & Infrastructure
| Technology | Purpose |
|---|---|
| PostgreSQL | Primary relational database |
| Supabase | Managed PostgreSQL hosting |

---

## Project Structure

```
devhub/
├── devhub-backend/                     # Spring Boot application
│   ├── src/main/java/com/devhub/devhub_backend/
│   │   ├── auth/                       # Auth module (register, login, JWT)
│   │   │   ├── AuthController.java
│   │   │   ├── AuthService.java
│   │   │   └── dto/
│   │   ├── user/                       # User entity and repository
│   │   │   ├── User.java
│   │   │   └── UserRepository.java
│   │   ├── team/                       # Team management module
│   │   │   ├── Team.java
│   │   │   ├── TeamMember.java
│   │   │   ├── TeamRole.java
│   │   │   ├── TeamController.java
│   │   │   ├── TeamService.java
│   │   │   └── dto/
│   │   ├── api/
│   │   │   ├── collection/             # API collections module
│   │   │   ├── endpoint/               # API endpoints module
│   │   │   └── tester/                 # Proxy tester + request logs module
│   │   ├── bug/                        # Bug tracker module
│   │   ├── environment/                # Environment variable manager module
│   │   ├── security/                   # JWT filter, security config
│   │   │   ├── JwtService.java
│   │   │   ├── JwtAuthFilter.java
│   │   │   ├── SecurityConfig.java
│   │   │   └── UserDetailsServiceImpl.java
│   │   └── DevhubBackendApplication.java
│   ├── src/main/resources/
│   │   └── application.properties
│   └── pom.xml
│
└── devhub-frontend/                    # React application
    ├── src/
    │   ├── api/
    │   │   ├── axios.js                # Axios instance with JWT interceptor
    │   │   └── services/               # One service file per module
    │   ├── components/                 # Shared UI components
    │   ├── context/
    │   │   └── AuthContext.jsx         # Global auth state
    │   ├── layouts/
    │   │   └── AppLayout.jsx           # Protected layout with sidebar
    │   ├── pages/                      # One page per route
    │   ├── App.jsx                     # Routes + ProtectedRoute
    │   └── main.jsx
    └── package.json
```

---

## Getting Started

### Prerequisites

- Java 17 JDK
- Node.js 18+ and npm
- PostgreSQL database (local or [Supabase](https://supabase.com))
- Maven 3.x

---

### Backend Setup

**1. Clone the repository**
```bash
git clone https://github.com/Vasanth-Loganathan/devhub.git
cd devhub/devhub-backend
```

**2. Configure the database**

Open `src/main/resources/application.properties` and update:

```properties
spring.datasource.url=jdbc:postgresql://<your-host>:5432/postgres
spring.datasource.username=postgres
spring.datasource.password=your_password_here
spring.datasource.driver-class-name=org.postgresql.Driver

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect

jwt.secret=your_jwt_secret_minimum_32_characters_long
jwt.expiration=86400000

server.port=8000
```

> **Note:** Add `application.properties` to `.gitignore` to keep credentials out of version control.

**3. Run the backend**
```bash
mvn spring-boot:run
```

The server starts at `http://localhost:8000`. All database tables are auto-created by Hibernate on first run.

---

### Frontend Setup

**1. Navigate to the frontend folder**
```bash
cd devhub/devhub-frontend
```

**2. Install dependencies**
```bash
npm install
```

**3. Update the API base URL**

Open `src/api/axios.js` and set your backend URL:
```js
const api = axios.create({
  baseURL: 'http://localhost:8000'
})
```

**4. Start the development server**
```bash
npm run dev
```

Open `http://localhost:8081` in your browser.

---

## Environment Variables

DevHub supports environment variable management as a built-in feature. Variables are stored per environment (Development, Staging, Production) in the database.

For the application itself, store your backend credentials in `application.properties` (excluded from git):

| Variable | Description |
|---|---|
| `spring.datasource.url` | PostgreSQL connection URL |
| `spring.datasource.username` | Database username |
| `spring.datasource.password` | Database password |
| `jwt.secret` | JWT signing secret (min 32 chars) |
| `jwt.expiration` | Token expiry in milliseconds (86400000 = 24h) |
| `server.port` | Backend server port |

---

## API Endpoints

All endpoints except `/api/auth/**` require:
```
Authorization: Bearer <jwt_token>
```

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and receive JWT |

### Teams
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/teams` | Create a team |
| GET | `/api/teams/my-teams` | Get all teams for current user |
| GET | `/api/teams/{teamId}` | Get team details with members |
| POST | `/api/teams/{teamId}/invite` | Invite a member (PM only) |
| DELETE | `/api/teams/{teamId}/members/{userId}` | Remove a member (PM only) |
| PATCH | `/api/teams/{teamId}/members/{userId}/role` | Change member role (PM only) |

### API Collections
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/teams/{teamId}/collections` | Get all collections |
| POST | `/api/teams/{teamId}/collections` | Create a collection |
| PUT | `/api/teams/{teamId}/collections/{id}` | Update a collection |
| DELETE | `/api/teams/{teamId}/collections/{id}` | Delete a collection |

### API Endpoints
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/collections/{collectionId}/endpoints` | Get all endpoints |
| POST | `/api/collections/{collectionId}/endpoints?teamId=` | Create an endpoint |
| PUT | `/api/collections/{collectionId}/endpoints/{id}?teamId=` | Update an endpoint |
| DELETE | `/api/collections/{collectionId}/endpoints/{id}?teamId=` | Delete an endpoint |

### Proxy Tester
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/tester/send` | Forward a live HTTP request |
| GET | `/api/tester/logs/{endpointId}` | Get full request history |
| GET | `/api/tester/logs/{endpointId}/recent` | Get last 5 requests |

### Bug Tracker
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/teams/{teamId}/bugs` | Get bugs (filter: `?status=` or `?severity=`) |
| POST | `/api/teams/{teamId}/bugs` | Create a bug report |
| PUT | `/api/teams/{teamId}/bugs/{bugId}` | Update bug details |
| PATCH | `/api/teams/{teamId}/bugs/{bugId}/status` | Update bug status |
| DELETE | `/api/teams/{teamId}/bugs/{bugId}` | Delete a bug (PM only) |

### Environments
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/teams/{teamId}/environments` | Get all environments |
| POST | `/api/teams/{teamId}/environments` | Create environment (PM only) |
| DELETE | `/api/teams/{teamId}/environments/{envId}` | Delete environment (PM only) |
| POST | `/api/teams/{teamId}/environments/{envId}/variables` | Add a variable |
| PUT | `/api/teams/{teamId}/environments/{envId}/variables/{varId}` | Update a variable |
| DELETE | `/api/teams/{teamId}/environments/{envId}/variables/{varId}` | Delete a variable |

---

## Role-Based Access Control

DevHub has three roles. A user can have different roles in different teams.

| Action | Project Manager | Developer | Viewer |
|---|:---:|:---:|:---:|
| Create / manage teams | ✅ | ❌ | ❌ |
| Invite / remove members | ✅ | ❌ | ❌ |
| Create / edit collections & endpoints | ✅ | ✅ | ❌ |
| Send live API test requests | ✅ | ✅ | ❌ |
| View request log history | ✅ | ✅ | ✅ |
| Create / edit bugs | ✅ | ✅ | ❌ |
| Delete bugs | ✅ | ❌ | ❌ |
| Change bug status | ✅ | ✅ | ❌ |
| Create environments | ✅ | ❌ | ❌ |
| Add / edit environment variables | ✅ | ✅ | ❌ |
| Reveal secret variables | ✅ | ✅ | ❌ |
| Read all team content | ✅ | ✅ | ✅ |

---

## Database Schema

```
users               teams               team_members
──────────          ──────────          ──────────────────
id (PK)             id (PK)             id (PK)
name                name                team_id (FK)
email (UNIQUE)      description         user_id (FK)
password            created_by (FK)     role (ENUM)
created_at          created_at          joined_at

api_collections     api_endpoints       request_logs
───────────────     ─────────────       ────────────────
id (PK)             id (PK)             id (PK)
name                method (ENUM)       method
description         url                 url
team_id (FK)        description         request_body
created_by (FK)     headers             status_code
created_at          request_body        response_body
                    expected_response   response_time_ms
                    collection_id (FK)  endpoint_id (FK)
                    created_by (FK)     executed_by (FK)
                    created_at          executed_at

bugs                environments        env_variables
────────            ────────────        ─────────────
id (PK)             id (PK)             id (PK)
title               name                key
description         team_id (FK)        value
severity (ENUM)     created_by (FK)     is_secret
status (ENUM)       created_at          environment_id (FK)
team_id (FK)                            created_at
assignee_id (FK)                        updated_at
created_by (FK)
endpoint_id (FK)
created_at
updated_at
```

---

## Screenshots
Login 
![Login Page](docs/images/image.png)

Dashboard
![dashboard](docs/images/image-1.png)

Collection
![API Collections](docs/images/image-2.png)

API Tester
![API Tester](docs/images/image-3.png)

Request Logs
![Request Logs](docs/images/image-4.png)

Bugs
![Bug Tracker](docs/images/image-5.png)

Environments
![Environment Variables](docs/images/image-6.png)

Teams
![Team](docs/images/image-7.png)

| Page | Description |
|---|---|
| `/login` | Login page | 
| `/dashboard` | Stats overview with recent bugs and team members | 
| `/collections` | Split-panel API documentation browser | 
| `/tester` | Live API request tester with response viewer | 
| `/request-logs` | Request logs | 
| `/bugs` | Kanban bug tracker board | 
| `/environments` | Environment variable manager with secret masking | 
| `/team` | Team member management with role assignment | 


---

## Contributors

| Name | Role |
|---|---|
| Vasanth Logu | Software Developer |

---

## License

This project was built as an academic mini project.

---

> Built with React JS + Spring Boot + PostgreSQL
