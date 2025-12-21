# Notion Lite

A real-time collaborative notes application built with modern technologies - like Notion, but open and simple.

![Notion Lite](https://via.placeholder.com/800x400?text=Notion+Lite)

## 🚀 Features

- **Rich Text Editor** - Block-based editing with TipTap (headings, lists, code blocks, images, etc.)
- **Real-time Collaboration** - See changes as they happen with live cursors
- **Comments & Discussions** - Leave feedback on any block, resolve threads
- **Version History** - Browse and restore past versions
- **Workspaces & Permissions** - RBAC with Owner/Admin/Member/Viewer roles
- **Page Sharing** - Public links and granular permissions

## 🛠️ Tech Stack

### Frontend
- **React 19** + **TypeScript** + **Next.js 16**
- **TailwindCSS 4** - Styling
- **TipTap** - Rich text editor
- **TanStack Query** - Data fetching & caching
- **Zustand** - State management
- **Socket.IO Client** - Real-time communication

### Backend
- **Node.js** + **NestJS** - API framework
- **Socket.IO** - WebSocket server for real-time
- **Prisma** - Type-safe ORM
- **PostgreSQL** - Database
- **Redis** - Caching & presence

### DevOps
- **Docker** + **Docker Compose**
- Environment-based configuration

## 📁 Project Structure

```
notion-lite/
├── client/                 # Next.js Frontend
│   ├── src/
│   │   ├── app/           # App router pages
│   │   ├── components/    # React components
│   │   ├── hooks/         # Custom React hooks
│   │   ├── lib/           # Utilities & configs
│   │   ├── stores/        # Zustand stores
│   │   └── types/         # TypeScript definitions
│   └── package.json
│
├── server/                 # NestJS Backend
│   ├── src/
│   │   ├── auth/          # Authentication module
│   │   ├── users/         # Users module
│   │   ├── workspaces/    # Workspaces module
│   │   ├── pages/         # Pages module
│   │   ├── blocks/        # Blocks module
│   │   ├── comments/      # Comments module
│   │   ├── versions/      # Version history module
│   │   ├── upload/        # File uploads module
│   │   ├── gateway/       # WebSocket gateway
│   │   ├── prisma/        # Prisma service
│   │   └── common/        # Shared utilities
│   ├── prisma/
│   │   └── schema.prisma  # Database schema
│   └── package.json
│
├── docker-compose.yml      # PostgreSQL + Redis + API
└── package.json           # Root monorepo scripts
```

## 🏃 Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- npm or yarn

### 1. Clone and Install

```bash
cd notion-lite

# Install all dependencies
npm run install:all
```

### 2. Start Database & Redis

```bash
# Start PostgreSQL and Redis containers
npm run docker:up
```

### 3. Setup Database

```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate
```

### 4. Start Development Servers

```bash
# Start both frontend and backend
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000
- API Docs: http://localhost:4000/api/docs

## 🔧 Environment Variables

Create `.env` files in both `client/` and `server/` directories:

### server/.env
```env
DATABASE_URL=postgresql://notion:notion_secret@localhost:5432/notion_lite
REDIS_URL=redis://localhost:6379
JWT_SECRET=your_jwt_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
PORT=4000
FRONTEND_URL=http://localhost:3000
```

### client/.env.local
```env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_WS_URL=ws://localhost:4000
```

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| POST | `/api/auth/refresh` | Refresh token |
| GET | `/api/auth/me` | Get current user |

### Workspaces
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/workspaces` | List workspaces |
| POST | `/api/workspaces` | Create workspace |
| GET | `/api/workspaces/:id` | Get workspace |
| PATCH | `/api/workspaces/:id` | Update workspace |
| DELETE | `/api/workspaces/:id` | Delete workspace |

### Pages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/workspaces/:id/pages` | List pages |
| POST | `/api/workspaces/:id/pages` | Create page |
| GET | `/api/pages/:id` | Get page with blocks |
| PATCH | `/api/pages/:id` | Update page |
| DELETE | `/api/pages/:id` | Delete page |

### Blocks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/pages/:id/blocks` | Get blocks |
| POST | `/api/pages/:id/blocks` | Create block |
| PATCH | `/api/blocks/:id` | Update block |
| DELETE | `/api/blocks/:id` | Delete block |

## ⚡ WebSocket Events

### Client → Server
- `join:page` - Join a page room
- `leave:page` - Leave a page room
- `cursor:move` - Cursor position update
- `block:create/update/delete/move` - Block operations

### Server → Client
- `presence:update` - Online users list
- `cursor:update` - Other users' cursors
- `block:created/updated/deleted/moved` - Block changes

## 🧪 Testing

```bash
# Run frontend tests
cd client && npm test

# Run backend tests
cd server && npm test

# Run e2e tests
cd server && npm run test:e2e
```

## 📦 Production Build

```bash
# Build all
npm run build

# Or separately
npm run build:client
npm run build:server
```

## 🐳 Docker Production

```bash
docker-compose -f docker-compose.prod.yml up -d
```

## 📝 License

MIT

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

Built with ❤️ for collaboration
