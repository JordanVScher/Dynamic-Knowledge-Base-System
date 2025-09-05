# Dynamic Knowledge Base API

A RESTful API built with **Node.js** and **TypeScript** for managing a dynamic knowledge base.  
The system handles **topics**, **resources**, and **users** with support for:

- **Version control** (new version on every topic update)  
- **Hierarchical structure** (topics with parent/child relationships)  
- **Recursive retrieval** (fetch a topic with all subtopics as a tree)  
- **Custom algorithms** (shortest path between topics without external graph libs)  
- **Role-based permissions** (Admin, Editor, Viewer)  
- **Clean architecture** using design patterns (Factory, Strategy, Composite)  

# 📖 API Endpoints

## 🔍 Health
| Method | Endpoint   | Description |
|--------|------------|-------------|
| GET    | `/health`  | Checks if the API is running and healthy. Useful for monitoring. |

---

## 📌 Topics
| Method | Endpoint          | Headers / Query Params | Description |
|--------|-------------------|------------------------|-------------|
| GET    | `/topics/:id`     | `x-user-id` required <br> Query params: `includeChildren`, `includeParent`, `includeResources` | Fetch a topic by ID, with optional children, parent, and resources. |
| POST   | `/topics`         | `x-user-id` required (Admin/Editor) | Create a new topic with optional resources. |
| PUT    | `/topics/:id`     | `x-user-id` required (Admin/Editor) | Update a topic. Creates a **new version** while keeping history. Supports updating/adding resources. |
| DELETE | `/topics/:id`     | `x-user-id` required (Admin) | Delete a topic by ID. |

---

## 📂 Topic Versions
| Method | Endpoint                               | Headers | Description |
|--------|----------------------------------------|---------|-------------|
| GET    | `/topics/key/:topicKey/version/:version` | `x-user-id` required | Fetch a specific version of a topic by its `topicKey` and version number. Useful for history and rollback. |

---

## 🌳 Topic Tree
| Method | Endpoint                 | Headers / Query Params | Description |
|--------|--------------------------|------------------------|-------------|
| GET    | `/topics/tree/:id`       | `x-user-id` required <br> Query params: `startId`, `endId` | Retrieve the **topic hierarchy** starting from a given ID. If `startId` and `endId` are provided, computes the **shortest path** between them. |

---

✅ **Features covered by API:**
- CRUD operations for **Topics**
- **Versioning** system (history preserved on updates)
- **Recursive retrieval** of topic hierarchies
- **Shortest path algorithm** between topics
- **Role-based access control** enforced with `x-user-id`


---

## 🚀 Getting Started

### 1. Install Dependencies

```
npm install
```
### 2. Set Up the Database

This project uses SQLite.

Run the schema and seed script:
```
sqlite3 src/config/db/database.sqlite < src/config/db/database.sql
```
This will:

    Drop and recreate users, topics, and resources tables
    Insert seed data for testing
    By default, the app looks for knowledge.db in the project root.
    Adjust this in config if needed.

### 3. Run the Server
```
npm run dev
```
Server will be available at:
```
http://localhost:3000
```
Project Structure:

src/
 ├── controllers/   # Handle HTTP requests/responses
 ├── services/      # Business logic (versioning, recursion, shortest path, etc.)
 ├── models/        # Entities and interfaces
 ├── routes/        # Express routes
 ├── middleware/    # Auth, validation, error handling
 ├── responses/     # Standardized messages & error types
 └── config/        # Database setup & configuration

Current Features:

    CRUD for Topics with versioning
    CRUD for Resources linked to topics
    Recursive retrieval: fetch a topic tree
    Custom shortest-path algorithm between topics
    User roles: Admin, Editor, Viewer
    Integration tests for critical endpoints

### 4. Testing

Run all tests with:
```
npm test
```
Integration tests spin up the API and run against SQLite.
Import "Dynamic Knowledge Base System.postman_collection.json" on Postman to call the endpoints. Replace the ids.

### 5. Points for Improvement
    Authentication & JWT: proper login and token access
    Migrations: replace raw SQL file with a tool (e.g., Prisma, Knex)
    Better test isolation: use in-memory SQLite per test run
    Logging & monitoring: structured logs and error monitoring
    CI/CD: GitHub Actions for linting, testing, and deployment
    API documentation: Swagger/OpenAPI
    Caching & performance: optimize recursive queries
    Frontend integration: UI for browsing/editing knowledge base

### 6. Evaluation Focus

This project demonstrates:
    Advanced OOP (abstract classes, interfaces, design patterns)
    Complex business logic (versioning, recursion, shortest path)
    Modular, SOLID-compliant architecture
    Clean, tested, and extensible code
