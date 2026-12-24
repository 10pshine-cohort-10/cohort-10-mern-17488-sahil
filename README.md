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

Create a `.env` file using `.env.example` as a reference.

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
| `npm test` | Run backend tests |
| `npm run lint` | Check code quality |
| `npm run lint:fix` | Fix supported linting issues |
| `npm run format` | Format source code |
| `npm run format:check` | Check code formatting |

### Available API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend availability |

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
