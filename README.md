# Notes App — 10Pearls Shine

A full-stack Notes application developed as part of the 10Pearls Shine Internship Program.

## Backend Setup

### Prerequisites

- Node.js 24 LTS
- npm

### Installation

```bash
cd backend
npm ci
```

### Database Setup

The backend uses PostgreSQL with Sequelize.

1. Install and start PostgreSQL.
2. Create separate databases for development (`notes_app`) and testing (`notes_app_test`) using pgAdmin or psql.
3. Copy `backend/.env.example` to `backend/.env`, enter your PostgreSQL credentials, and replace `JWT_SECRET` with your own secret value.

### Running the Application

```bash
npm run dev
```

The backend runs on `http://localhost:5000` by default.

### Available Commands

| Command | Description |
|---|---|
| `npm start` | Start the server |
| `npm run dev` | Start the development server |
| `npm test` | Run the health endpoint test |
| `npm run lint` | Check code quality |
| `npm run lint:fix` | Fix supported linting issues |
| `npm run format` | Format source code |
| `npm run format:check` | Check code formatting |

### Available API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend availability |

### Database Commands

Run these commands from the backend directory with PostgreSQL running.

| Command | Description |
|---|---|
| `npm run db:migrate` | Run pending migrations |
| `npm run db:migrate:undo` | Undo the last migration |
| `npm run db:migrate:status` | Check migration status |
| `npm run db:migrate:test` | Run migrations on the test database |
| `npm run test:db` | Test the database connection |
| `npm run test:all` | Run all backend tests |

## Frontend Setup

### Installation

```bash
cd frontend
npm ci
```

### Development

```bash
npm run dev
```

Open the local URL printed by Vite.

### Testing

```bash
npm test
```
