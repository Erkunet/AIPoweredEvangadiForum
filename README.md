
## Team

** 🚀  GROUP_ONE — Evangadi Forum Project, Group 3 (May 22, 2026 batch)**

##  Habiba ~ Berhanu ~ Kaleb ~ Nigusu ~ Yohannes ~ Birhan ~ Erku

# AI-Powered Evangadi Forum

## 🎨 Visual Preview

![](frontend/public/eva.png)

A full-stack question-and-answer forum built to help learners ask questions, share knowledge, find relevant answers, and use AI-powered tools to learn more effectively. The project combines a React frontend, an Express/Node.js backend, MySQL persistence, Google Gemini services, document-based retrieval (RAG), and real-time communication with Socket.IO.

## Project Highlights

- **User authentication** — registration and login with password hashing and JWT-based authentication.
- **Question and answer forum** — create, browse, update, and delete questions and answers.
- **AI assistant** — ask questions through an AI-powered assistant.
- **AI question support** — AI-assisted question drafting and answer-fit/similarity support are exposed through the question API.
- **Semantic question search** — question embeddings support meaning-based question discovery.
- **PDF knowledge base (RAG)** — upload and manage PDF documents, split extracted text into chunks, create embeddings, and ask questions grounded in document content.
- **Voice-message support** — the backend includes voice-message upload storage and Socket.IO infrastructure for real-time features.
- **Bookmarks** — save questions and manage a personal bookmarked-question list.
- **Notifications** — receive in-app notifications, view unread counts, mark notifications as read, and delete them.
- **Admin reports** — admin-only reporting endpoints and a reports dashboard for forum activity and usage insights.
- **Profile settings** — view and update profile information and change account passwords.
- **Admin question management** — protected administration area for managing forum questions.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React 19, Vite, React Router |
| Styling and UI | CSS Modules, Tailwind CSS (Vite integration), Lucide React, Framer Motion |
| HTTP communication | Axios |
| Backend | Node.js, Express 5 (ES modules) |
| Database | MySQL, `mysql2` |
| Authentication and validation | JSON Web Tokens, bcryptjs, express-validator |
| AI | Google Gemini SDKs (`@google/genai`, `@google/generative-ai`) |
| Retrieval-augmented generation | PDF parsing, text chunking, embeddings, MySQL-backed document/chunk storage |
| Real-time communication | Socket.IO |
| File uploads | Multer |
| Frontend tests | Vitest, Testing Library |

## Repository Structure

```text
AIPoweredEvangadiForum/
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/       # Shared UI components and layout
│       ├── contexts/         # Authentication and notification state
│       ├── pages/            # Application pages
│       ├── services/         # API clients grouped by feature
│       ├── styles/           # Shared page-level styles
│       ├── lib/              # Shared utilities
│       ├── App.jsx
│       └── main.jsx
└── backend/
    ├── db/
    │   ├── config.js         # MySQL connection and query helpers
    │   └── schema.sql        # Database schema
    ├── src/
    │   ├── api/              # Feature-based routes, controllers, services
    │   ├── middleware/       # Authentication, authorization, validation, errors
    │   └── socket/           # Socket.IO setup
    ├── uploads/
    │   ├── rag/              # Uploaded PDF documents
    │   └── voice-messages/   # Voice-message uploads
    └── index.js              # Express and HTTP server entry point
```

The backend uses a modular feature structure. Routes receive requests, controllers coordinate request/response handling, and services contain feature-specific operations and database logic.

## Main Application Areas

| Area | What it does |
|---|---|
| Landing and authentication | Public landing page, registration, and login |
| Dashboard | Browse forum questions |
| Ask a question | Submit a question to the community |
| Question details | Read a question, view answers, and participate |
| My Questions | View questions created by the signed-in user |
| AI Assistant | Submit prompts to the AI assistant |
| RAG Documents | Upload, list, inspect, search, and query PDF documents |
| Bookmarks | View saved questions |
| Profile | Update profile details and password |
| Reports | View administrator reporting data |
| Admin Questions | Access administrative question management |

## Getting Started

### Prerequisites

Install the following before running the project:

- Node.js (a current LTS release is recommended)
- npm
- MySQL Server
- A Google Gemini API key for AI and embedding functionality

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd <repository-folder>
```

Use the actual repository URL and folder name for your GitHub project.

### 2. Create the database

Create a MySQL database, for example:

```sql
CREATE DATABASE evangadi_forum;
```

Import the schema from the backend directory:

```bash
mysql -u YOUR_DB_USER -p evangadi_forum < backend/db/schema.sql
```

The schema defines the core forum tables as well as tables for question vectors, PDF documents and chunks, bookmarks, notifications, AI assistant logs, and reporting indexes.

> **Important:** The schema contains `DROP TABLE IF EXISTS` statements. Importing it into an existing database can delete and recreate those tables and their data. Back up your database before re-running it.

### 3. Configure the backend environment

Create `backend/.env` using the following template. Replace every placeholder with your own local values; do not commit real credentials.

```env
PORT=3778

DB_HOST=localhost
DB_USER=your_mysql_user
DB_PASS=your_mysql_password
DB_NAME=evangadi_forum

JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d

GEMINI_API_KEY=your_gemini_api_key
GEMINI_EMBEDDING_MODEL=your_supported_embedding_model
GEMINI_TEXT_MODEL=your_supported_text_model

RECOMMEND_THRESHOLD=0.70
RECOMMEND_K=5

RAG_UPLOAD_DIR=uploads/rag
RAG_MAX_UPLOAD_MB=10
RAG_CHUNK_CHARS=1200
RAG_CHUNK_OVERLAP=150
RAG_MAX_CHUNKS_PER_DOC=100
RAG_MAX_PDFS_PER_USER=10
RAG_MIN_TEXT_CHARS=100
RAG_SEARCH_THRESHOLD=0.50
RAG_SEARCH_K=5
```

Use model identifiers supported by the Gemini API and compatible with the implementation in this repository. If the project already has an environment file, keep its variable names aligned with the code and replace any exposed credentials. Never publish API keys, database passwords, or JWT secrets.

### 4. Configure the frontend

Create `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:3778/api
```

The frontend API base URL should point to the backend server and its `/api` prefix.

### 5. Install dependencies

Open two terminals.

**Terminal 1 — backend**

```bash
cd backend
npm install
```

**Terminal 2 — frontend**

```bash
cd frontend
npm install
```

### 6. Run the application

**Start the backend**

```bash
cd backend
npm run dev
```

The backend starts on `http://localhost:3778` by default. It checks the MySQL connection before starting and exposes a health endpoint:

```text
GET http://localhost:3778/health
```

**Start the frontend**

```bash
cd frontend
npm run dev
```

Vite prints the local frontend URL in the terminal (commonly `http://localhost:5173`).

## API Overview

All API routes are mounted under `/api`.

| Feature | Method | Endpoint | Purpose |
|---|---:|---|---|
| Authentication | POST | `/api/auth/register` | Register a user |
| Authentication | POST | `/api/auth/login` | Sign in |
| Questions | GET | `/api/questions` | List questions |
| Questions | POST | `/api/questions` | Create a question |
| Questions | GET | `/api/questions/search` | Search questions |
| Questions | GET | `/api/questions/:questionHash` | Get question details |
| Questions | PUT | `/api/questions/:questionHash` | Update a question |
| Questions | DELETE | `/api/questions/:questionHash` | Delete a question |
| Answers | POST | `/api/answers` | Create an answer |
| Answers | PUT | `/api/answers/:answerId` | Update an answer |
| Answers | DELETE | `/api/answers/:answerId` | Delete an answer |
| AI assistant | POST | `/api/ai-assistant/answer` | Submit a prompt to the assistant |
| RAG | POST | `/api/rag/documents` | Upload a PDF |
| RAG | GET | `/api/rag/documents` | List the user's documents |
| RAG | GET | `/api/rag/documents/:documentId` | Get document details |
| RAG | GET | `/api/rag/documents/:documentId/search` | Search document content |
| RAG | POST | `/api/rag/documents/:documentId/query` | Ask a question about a document |
| RAG | DELETE | `/api/rag/documents/:documentId` | Delete a document |
| Bookmarks | GET | `/api/bookmarks` | List bookmarks |
| Bookmarks | POST | `/api/bookmarks` | Save a question |
| Bookmarks | DELETE | `/api/bookmarks/:questionId` | Remove a bookmark |
| Notifications | GET | `/api/notifications` | List notifications |
| Notifications | GET | `/api/notifications/unread-count` | Get unread count |
| Notifications | PATCH | `/api/notifications/read-all` | Mark all as read |
| Notifications | PATCH | `/api/notifications/:notificationId/read` | Mark one as read |
| Notifications | DELETE | `/api/notifications/:notificationId` | Delete a notification |
| Profile | GET | `/api/profile` | Get profile |
| Profile | PATCH | `/api/profile` | Update profile |
| Profile | PATCH | `/api/profile/password` | Change password |
| Reports | GET | `/api/reports/overview` | Get report overview |
| Reports | GET | `/api/reports/top-answered-questions` | Get most-answered questions |
| Reports | GET | `/api/reports/unanswered-questions` | Get unanswered questions |
| Reports | GET | `/api/reports/users` | Get user report data |
| Reports | GET | `/api/reports/activity` | Get activity report data |
| Reports | GET | `/api/reports/top-bookmarked-questions` | Get most-bookmarked questions |

Question routes also include AI-related helper endpoints for draft coaching, similar-question lookup, and answer-fit support. The reports and admin-question screens are intended for authorized administrators. Protected endpoints require the authentication expected by the backend middleware.

## Database Overview

The principal tables in `backend/db/schema.sql` include:

- `users` — accounts and user roles.
- `questions` and `answers` — forum content.
- `question_vectors` — embeddings used for semantic question search.
- `documents`, `document_chunks`, and `document_chunk_vectors` — uploaded PDF metadata, extracted chunks, and chunk embeddings for RAG.
- `bookmarks` — saved questions, with a unique user/question constraint.
- `notifications` — in-app notifications and read status.
- `ai_assistant_logs` — prompts and assistant responses.

Reporting data is calculated from the operational tables; the schema adds indexes to support report queries rather than maintaining a separate reports table.

## AI and RAG Workflow

### AI assistant

1. The user submits a prompt from the React interface.
2. The frontend service sends the request to the backend API.
3. The backend AI service communicates with the configured Gemini model.
4. The assistant response is returned to the frontend. Conversation logging is supported by the `ai_assistant_logs` table.

### Retrieval-augmented generation (RAG)

1. A signed-in user uploads a PDF.
2. Multer stores the file in the configured upload directory.
3. The backend extracts text and divides it into manageable chunks.
4. The application creates embeddings for the chunks and stores document/chunk metadata and vectors in MySQL.
5. When the user asks a document question, the backend retrieves relevant chunks and uses them as context for the AI response.

RAG results depend on the quality and amount of text extractable from the uploaded PDF. Scanned PDFs may require OCR support if their text is not embedded in the file.

## Available Scripts

### Frontend (`frontend/`)

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production frontend |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run the Vitest test suite |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run test:ui` | Open the Vitest UI |

### Backend (`backend/`)

| Command | Description |
|---|---|
| `npm run dev` | Start the backend with Nodemon |
| `npm start` | Start the backend with Node.js |
| `npm test` | Run Node's built-in test runner |

## Security and Deployment Notes

- Keep `.env` files out of Git. Commit an `.env.example` containing placeholders instead.
- If credentials were ever committed or shared, rotate them before deployment.
- Use a strong, unique `JWT_SECRET`.
- Configure CORS to allow only trusted frontend origins in production.
- Serve the application over HTTPS in production.
- Validate and limit uploaded files; keep upload directories private and apply suitable retention policies.
- Back up the MySQL database before schema changes.
- Configure production storage for uploaded PDFs and voice messages; local upload folders are not automatically durable across all hosting platforms.
- Review authorization rules for all admin and user-owned resources before deployment.


---

*Update this README as the project evolves, especially when API routes, environment variables, deployment settings, or feature behavior changes.*
