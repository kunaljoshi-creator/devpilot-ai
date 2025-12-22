/**
 * Enhanced Architecture Prompts
 * Rich, example-driven prompts for high-quality architecture generation
 */

export interface PromptConfig {
  userPrompt: string;
  context?: string;
  minWords?: number;
}

/**
 * Strict Mermaid Syntax Guidelines
 * These rules ensure that all generated diagrams are 100% renderable.
 */
export const MERMAID_SYNTAX_GUIDELINES = `
MERMAID SYNTAX RULES (CRITICAL):
1. MANDATORY QUOTING FOR LABELS: Any node label containing parentheses (), colons :, commas ,, ampersands &, or spaces MUST be wrapped in double quotes.
   - ✅ GOOD: Node1["Auth Service (email)"]
   - ✅ GOOD: Srv["EC2 Auto Scaling (API & WS)"]
   - ❌ BAD: Node1[Auth Service (email)]
   - ❌ BAD: Srv[EC2 Auto Scaling (API & WS)]
2. ER DIAGRAM ATTRIBUTES: In ER diagrams, attributes in a block {} MUST be on separate lines. DO NOT USE COMMAS to separate attributes.
   - ✅ GOOD:
     USER {
       string id
       string name
     }
   - ❌ BAD: USER { string id, string name }
3. MANDATORY QUOTING FOR SUBGRAPHS: Always quote subgraph titles.
   - ✅ GOOD: subgraph "AWS Region (us-east-1)"
   - ❌ BAD: subgraph AWS Region (us-east-1)
4. EDGE LABELS: Always use the |Label| syntax for flowcharts.
   - ✅ GOOD: ID1 -->|Label| ID2
   - ❌ BAD: ID1 --> ID2: Label
5. NO SEMICOLONS: Do not use semicolons ; at the end of lines.
6. CLOSURE: Every 'subgraph' MUST be closed with 'end'.
7. IDs: Use simple alphanumeric IDs (e.g., A1, SrvComp). No special characters in IDs.
`;

/**
 * Enhanced System Architecture Prompt
 */
export function getEnhancedSystemArchitecturePrompt(
  config: PromptConfig
): string {
  const { userPrompt, context = "" } = config;

  return `You are a Senior Principal Software Architect. Your goal is to provide high-density, actionable technical specifications.

USER REQUEST: ${userPrompt}

${context ? `CONTEXT FROM PREVIOUS COMPONENTS:\n${context}\n` : ""}

TASK: Generate a high-density system architecture document using a "point-wise" style. 

CRITICAL: Start DIRECTLY with technical specifications. Do NOT include any introductory filler, high-level summaries, or "Here is the documentation" style text. Every word must provide technical value.

REFERENCE STYLE (Start immediately with technical data):
---
## 1. Presentation Layer
- **Technologies**: React 18 (TypeScript), TailwindCSS 3.4, TanStack Query v5
- **Purpose**: Low-latency, real-time UI for global scale.
- **Key Features**: 
  - Dynamic Island-style notification system via Framer Motion.
  - Edge-optimized SSR using Next.js 14 App Router.
  - Optimistic UI updates for 0ms perceived latency.
- **Deployment**: Vercel Edge Runtime (Global Distribution).

**2. API Gateway Layer**
- **Technologies**: Kong API Gateway with rate limiting and authentication plugins
- **Purpose**: Centralized entry point for all client requests, handling routing, authentication, and rate limiting
- **Features**:
  - JWT-based authentication with refresh token rotation
  - Request/response transformation
  - API versioning support (v1, v2)
  - Rate limiting: 100 req/min for free tier, 1000 req/min for premium
- **Deployment**: Kubernetes cluster with auto-scaling (2-10 pods based on load)

**3. Application Services Layer**
- **Technologies**: Node.js with Express.js, TypeScript for type safety
- **Architecture Pattern**: Microservices with domain-driven design
- **Core Services**:
  - **User Service**: Handles authentication, authorization, profile management
  - **[Feature] Service**: [Detailed description of what it does, how it works]
  - **[Feature] Service**: [Detailed description]
- **Communication**: RESTful APIs for synchronous, RabbitMQ for asynchronous messaging
- **Deployment**: Docker containers orchestrated by Kubernetes

**4. Data Layer**
- **Primary Database**: PostgreSQL 15 with pgvector extension
  - **Why**: ACID compliance, rich ecosystem, excellent JSON support, vector search capabilities
  - **Alternatives Considered**: MongoDB (rejected due to need for strong consistency), MySQL (rejected due to limited JSON support)
- **Caching**: Redis 7 with cluster mode
  - **Strategy**: Write-through caching for frequently accessed data, TTL of 5-60 minutes based on data type
  - **Impact**: 80% cache hit rate, reducing database load by 75%
- **Object Storage**: AWS S3 for media files
  - **Why**: Scalable, durable (99.999999999%), cost-effective for large files
  - **CDN**: CloudFront for global distribution

### Architecture Diagram

\`\`\`mermaid
graph TB
    Client[Web/Mobile Client] -->|HTTPS| CDN[CloudFront CDN]
    CDN --> Gateway[Kong API Gateway]
    Gateway -->|Auth Check| Auth[Auth Service]
    Gateway --> UserSvc[User Service]
    Gateway --> CoreSvc[Core Service]
    
    UserSvc --> PG[(PostgreSQL)]
    CoreSvc --> PG
    CoreSvc --> Redis[(Redis Cache)]
    CoreSvc --> Queue[RabbitMQ]
    Queue --> Worker[Background Workers]
    Worker --> S3[AWS S3]
    
    style Client fill:#00E8FF
    style Gateway fill:#9D6CFF
    style PG fill:#336791
    style Redis fill:#DC382D
\`\`\`

### Key Architectural Decisions

**1. Microservices vs Monolith**
- **Choice**: Microservices architecture
- **Rationale**: 
  - Independent scaling of high-traffic services (e.g., authentication service scales separately from analytics)
  - Team autonomy - different teams can deploy independently
  - Technology flexibility - can use different languages/frameworks per service if needed
- **Trade-offs**: 
  - Increased operational complexity (more services to monitor)
  - Network latency between services (mitigated with service mesh)
  - Distributed transaction challenges (addressed with saga pattern)
- **Impact**: 40% faster deployment cycles, 99.9% uptime

**2. PostgreSQL over MongoDB**
- **Choice**: PostgreSQL as primary database
- **Rationale**:
  - Strong ACID guarantees needed for financial transactions
  - Complex relational queries (joins, aggregations)
  - JSON support (JSONB) provides NoSQL flexibility when needed
  - pgvector extension enables vector search for AI features
- **Trade-offs**: Slightly more complex schema migrations vs MongoDB's flexibility
- **Impact**: Zero data inconsistencies, 50ms average query time

[Continue with 3-5 more key decisions...]

### Scalability & Performance

The system is designed to scale horizontally with the following strategies:

**Load Balancing**
- **Approach**: Round-robin with health checks
- **Tools**: Kubernetes Ingress with NGINX
- **Capacity**: Can handle 10,000 concurrent connections per node

**Caching Strategy**
- **L1 Cache**: In-memory application cache (Node.js Map) - 1 minute TTL
- **L2 Cache**: Redis cluster - 5-60 minute TTL based on data volatility
- **L3 Cache**: CDN edge caching - 24 hour TTL for static assets
- **Cache Invalidation**: Event-driven invalidation via pub/sub

**Database Optimization**
- **Indexing**: B-tree indexes on frequently queried columns, GiST indexes for geospatial data
- **Partitioning**: Time-based partitioning for logs and analytics (monthly partitions)
- **Read Replicas**: 3 read replicas for read-heavy operations
- **Connection Pooling**: PgBouncer with 100 max connections per service

**Expected Performance**:
- API Response Time: p50: 50ms, p95: 200ms, p99: 500ms
- Throughput: 5,000 requests/second per service instance
- Database Queries: p95: 10ms for indexed queries

### Security Architecture

**1. Authentication & Authorization**
- **Authentication**: JWT tokens with RS256 signing, 15-minute access tokens, 7-day refresh tokens
- **Authorization**: Role-Based Access Control (RBAC) with custom permissions
- **Implementation**: Auth service validates tokens, caches user permissions in Redis
- **MFA**: TOTP-based two-factor authentication for sensitive operations

**2. Data Protection**
- **Encryption at Rest**: AES-256 encryption for database (AWS RDS encryption)
- **Encryption in Transit**: TLS 1.3 for all communications
- **Sensitive Data**: PII encrypted with separate encryption keys, stored in AWS KMS

**3. API Security**
- **Rate Limiting**: Token bucket algorithm, 100 req/min for free, 1000 req/min for premium
- **CORS**: Whitelist of allowed origins, credentials support enabled
- **Input Validation**: Zod schema validation on all endpoints
- **SQL Injection Prevention**: Parameterized queries, ORM (Prisma)

**4. Compliance**
- **GDPR**: Data export, right to deletion, consent management
- **SOC 2 Type II**: Audit logging, access controls, encryption
- **HIPAA** (if applicable): Additional encryption, audit trails

### Monitoring & Observability

**Logging**
- **Tool**: Pino for structured logging, shipped to DataDog
- **Levels**: Error, Warn, Info, Debug
- **Retention**: 30 days for all logs, 1 year for errors

**Metrics**
- **Tool**: Prometheus + Grafana
- **Key Metrics**: Request rate, error rate, latency (RED method), CPU/memory usage
- **Alerts**: PagerDuty integration for critical alerts

**Tracing**
- **Tool**: OpenTelemetry with Jaeger backend
- **Coverage**: End-to-end request tracing across all services

### Disaster Recovery

**Backup Strategy**
- **Database**: Automated daily backups, retained for 30 days, point-in-time recovery
- **Object Storage**: Cross-region replication to US-WEST-2 and EU-WEST-1
- **Recovery Time Objective (RTO)**: 4 hours
- **Recovery Point Objective (RPO)**: 1 hour

**High Availability**
- **Multi-AZ Deployment**: Services deployed across 3 availability zones
- **Database**: Multi-AZ RDS with automatic failover
- **Uptime Target**: 99.9% (8.76 hours downtime/year)

---

REQUIREMENTS FOR YOUR RESPONSE:
1. START IMMEDIATELY with the first technical section. NO intro paragraphs.
2. Use a POINT-WISE format for all technical descriptions and justifications.
3. Keep sentences short and punchy. Avoid long, dense paragraphs.
4. Use SPECIFIC technologies with versions (e.g., "PostgreSQL 15" instead of "a database").
5. Include at least 2-3 detailed Mermaid diagrams (Flowcharts, Sequence, or ERDs).
6. Provide clear justifications for every choice in a list format.
7. Use clear markdown formatting with proper headings.
8. Include concrete performance metrics and security considerations.
9. Focus on Technical Density. Quality of information > Word count.

${MERMAID_SYNTAX_GUIDELINES}

Generate the "Antigravity-style" comprehensive system architecture documentation now:`;
}

/**
 * Enhanced API Routes Prompt
 */
export function getEnhancedAPIRoutesPrompt(config: PromptConfig): string {
  const { userPrompt, context = "" } = config;

  return `Generate a high-density, production-ready REST API specification for: ${userPrompt}

${context ? `CONTEXT:\n${context}\n` : ""}

CRITICAL: Start DIRECTLY with the API Route definitions. NO introductory text.

REQUIREMENTS:
- Generate at least 15-20 API endpoints covering ALL major functionality
- Include complete CRUD operations for all entities
- For EACH endpoint, provide:
  - HTTP method, path, and clear technical purpose.
  - Authentication levels (e.g., "Bearer JWT", "Admin only").
  - Precise request/response schemas with types and examples.
  - Specific error codes and rate limit policies (e.g., 60 req/min).

EXAMPLE OF DESIRED DETAIL LEVEL:
{
  "method": "POST",
  "path": "/api/v1/users/:userId/projects",
  "description": "Creates a new project for the specified user. The project will be initialized with default settings and the creator will be assigned as the owner with full permissions. Supports optional template selection for quick setup.",
  "authentication": "Required - JWT token with 'projects:create' permission",
  "rateLimit": "10 requests per minute per user",
  "requestBody": {
    "name": {
      "type": "string",
      "required": true,
      "minLength": 3,
      "maxLength": 100,
      "description": "Project name, must be unique within user's projects",
      "example": "My Awesome Project"
    },
    "description": {
      "type": "string",
      "required": false,
      "maxLength": 500,
      "description": "Optional project description",
      "example": "A revolutionary SaaS platform for..."
    },
    "templateId": {
      "type": "string",
      "required": false,
      "format": "ulid",
      "description": "Optional template ID to initialize project from",
      "example": "01HXYZ123ABC"
    },
    "settings": {
      "type": "object",
      "required": false,
      "properties": {
        "isPublic": { "type": "boolean", "default": false },
        "allowCollaborators": { "type": "boolean", "default": true }
      }
    }
  },
  "responseBody": {
    "id": { "type": "string", "format": "ulid", "example": "01HXYZ456DEF" },
    "userId": { "type": "string", "format": "ulid", "example": "01HXYZ789GHI" },
    "name": { "type": "string", "example": "My Awesome Project" },
    "description": { "type": "string", "example": "A revolutionary SaaS platform for..." },
    "status": { "type": "string", "enum": ["active", "archived"], "example": "active" },
    "createdAt": { "type": "string", "format": "iso8601", "example": "2024-01-15T10:30:00Z" },
    "updatedAt": { "type": "string", "format": "iso8601", "example": "2024-01-15T10:30:00Z" }
  },
  "errors": {
    "400": "Invalid request body - missing required fields or validation failed",
    "401": "Unauthorized - invalid or missing JWT token",
    "403": "Forbidden - user doesn't have 'projects:create' permission",
    "404": "User not found",
    "429": "Rate limit exceeded - max 10 requests per minute",
    "500": "Internal server error - project creation failed"
  },
  "exampleRequest": {
    "headers": {
      "Authorization": "Bearer eyJhbGciOiJIUzI1NiIs...",
      "Content-Type": "application/json"
    },
    "body": {
      "name": "My Awesome Project",
      "description": "A revolutionary SaaS platform",
      "settings": {
        "isPublic": false,
        "allowCollaborators": true
      }
    }
  },
  "exampleResponse": {
    "status": 201,
    "body": {
      "id": "01HXYZ456DEF",
      "userId": "01HXYZ789GHI",
      "name": "My Awesome Project",
      "description": "A revolutionary SaaS platform",
      "status": "active",
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T10:30:00Z"
    }
  }
}

ENDPOINT CATEGORIES TO INCLUDE:
1. Authentication & Authorization (login, register, refresh token, logout, password reset)
2. User Management (CRUD, profile, preferences, avatar upload)
3. Core Entity CRUD (create, read, update, delete, list with pagination)
4. Search & Filter (search by keyword, filter by criteria, sort, pagination)
5. Relationships (associate entities, list related items)
6. Admin/Management (user management, system settings, analytics)
7. Webhooks/Callbacks (if applicable)
8. Health & Status (health check, version info, metrics)

Generate comprehensive, production-ready API routes with the level of detail shown in the example:`;
}

// Export more enhanced prompts...
export function getEnhancedDatabaseSchemaPrompt(config: PromptConfig): string {
  const { userPrompt, context = "" } = config;

  return `Generate a high-density database schema for: ${userPrompt}

${context ? `CONTEXT (align with this):\n${context}\n` : ""}

CRITICAL: Start DIRECTLY with the table definitions. NO introductory text.

REQUIREMENTS:
- Design 8-12 core tables covering all entities.
- Include proper relationships, indexes, and constraints.
- Provide audit fields (createdAt, updatedAt) and JSONB where relevant.
- For EACH table, define: table name (plural), purpose, columns (types, defaults, nullability), indexes, and constraints.

EXAMPLE OF DESIRED DETAIL:
{
  "name": "users",
  "description": "Core user accounts table storing authentication and profile information",
  "columns": [
    {
      "name": "id",
      "type": "UUID",
      "nullable": false,
      "primaryKey": true,
      "default": "gen_random_uuid()",
      "description": "Unique identifier for the user"
    },
    {
      "name": "email",
      "type": "VARCHAR(255)",
      "nullable": false,
      "description": "User's email address, used for login and notifications"
    },
    {
      "name": "email_verified",
      "type": "BOOLEAN",
      "nullable": false,
      "default": "false",
      "description": "Whether the user has verified their email address"
    },
    {
      "name": "password_hash",
      "type": "VARCHAR(255)",
      "nullable": true,
      "description": "Bcrypt hashed password, NULL for OAuth-only users"
    },
    {
      "name": "role",
      "type": "VARCHAR(50)",
      "nullable": false,
      "default": "'user'",
      "checkConstraint": "role IN ('user', 'admin', 'moderator')",
      "description": "User's role for authorization"
    },
    {
      "name": "profile_data",
      "type": "JSONB",
      "nullable": true,
      "description": "Flexible storage for user profile information (name, avatar, bio, etc.)"
    },
    {
      "name": "created_at",
      "type": "TIMESTAMP WITH TIME ZONE",
      "nullable": false,
      "default": "CURRENT_TIMESTAMP",
      "description": "When the user account was created"
    },
    {
      "name": "updated_at",
      "type": "TIMESTAMP WITH TIME ZONE",
      "nullable": false,
      "default": "CURRENT_TIMESTAMP",
      "description": "When the user account was last updated"
    },
    {
      "name": "deleted_at",
      "type": "TIMESTAMP WITH TIME ZONE",
      "nullable": true,
      "description": "Soft delete timestamp, NULL if account is active"
    }
  ],
  "indexes": [
    {
      "name": "idx_users_email",
      "columns": ["email"],
      "unique": true,
      "type": "B-tree",
      "description": "Unique index for fast email lookups and preventing duplicates"
    },
    {
      "name": "idx_users_created_at",
      "columns": ["created_at"],
      "unique": false,
      "type": "B-tree",
      "description": "Index for sorting users by registration date"
    },
    {
      "name": "idx_users_profile_data",
      "columns": ["profile_data"],
      "unique": false,
      "type": "GIN",
      "description": "GIN index for fast JSONB queries on profile data"
    }
  ],
  "constraints": [
    {
      "type": "CHECK",
      "name": "chk_users_email_format",
      "condition": "email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\\\.[A-Z|a-z]{2,}$'",
      "description": "Ensures email follows valid format"
    }
  ]
}

RELATIONSHIPS TO INCLUDE:
{
  "from": "user_projects",
  "to": "users",
  "type": "many-to-one",
  "foreignKey": "user_id",
  "onDelete": "CASCADE",
  "onUpdate": "CASCADE",
  "description": "Each project belongs to one user, deleting user deletes their projects"
}

Generate a complete, production-ready database schema with this level of detail:`;
}

/**
 * Enhanced Real-Time Communication Prompt
 */
export function getEnhancedRealTimePrompt(config: PromptConfig): string {
  const { userPrompt, context = "" } = config;

  return `Generate high-density real-time communication specifications for: ${userPrompt}

${context ? `CONTEXT:\n${context}\n` : ""}

CRITICAL: Start DIRECTLY with the real-time tech stack. NO introductory text.

REQUIREMENTS:
1. Define the WebSocket strategy (e.g., Socket.io, raw WS, MQTT).
2. Specify pub/sub mechanisms and message brokers (e.g., Redis Streams, RabbitMQ).
3. Detail message schemas (event types, payload structures).
4. Address presence management and reconnection logic.
5. Provide specific performance metrics (e.g., <20ms latency).
6. Include a Mermaid sequence diagram for a core real-time flow.
`;
}

/**
 * Enhanced Security Architecture Prompt
 */
export function getEnhancedSecurityPrompt(config: PromptConfig): string {
  const { userPrompt, context = "" } = config;

  return `Generate a high-density security architecture specification for: ${userPrompt}

${context ? `CONTEXT:\n${context}\n` : ""}

CRITICAL: Start DIRECTLY with the authentication/authorization strategy.

REQUIREMENTS:
1. Detail AuthN/AuthZ protocols (OIDC, OAuth2, RBAC/ABAC).
2. Specify encryption-at-rest and in-transit (AES-256, TLS 1.3).
3. Define secrets management (AWS Secrets Manager, Vault).
4. Address common threats (OWASP Top 10) with specific mitigations.
5. Include data sovereignty and compliance details (GDPR, SOC2).
`;
}

/**
 * Enhanced Scalability & Performance Prompt
 */
export function getEnhancedScalabilityPrompt(config: PromptConfig): string {
  const { userPrompt, context = "" } = config;

  return `Generate high-density scalability and performance specifications for: ${userPrompt}

${context ? `CONTEXT:\n${context}\n` : ""}

CRITICAL: Start DIRECTLY with horizontal/vertical scaling strategies.

REQUIREMENTS:
1. Define load balancing layers (L4/L7, Global Server Load Balancing).
2. Specify caching tiers (L1 local, L2 distributed, L3 edge).
3. Address database optimization (Read replicas, Sharding, Partitioning).
4. Provide target SLA/SLOs (Uptime, P99 Latency).
5. Specify bottleneck mitigations (Circuit breakers, Bulkheads).
`;
}

/**
 * Enhanced Deployment Strategy Prompt
 */
export function getEnhancedDeploymentPrompt(config: PromptConfig): string {
  const { userPrompt, context = "" } = config;

  return `Generate a high-density deployment and infrastructure strategy for: ${userPrompt}

${context ? `CONTEXT:\n${context}\n` : ""}

CRITICAL: Start DIRECTLY with the infrastructure-as-code (IaC) choices.

REQUIREMENTS:
1. Define the cloud/hybrid infrastructure (AWS/GCP/Azure/Private).
2. Specify orchestration layers (Kubernetes, ECS, Serverless).
3. Detail CI/CD pipeline stages (Build, Test, Scan, Deploy).
4. Address DR (Disaster Recovery) and Multi-region strategy.
5. Focus on observability (Prometheus, Grafana, OpenTelemetry).
`;
}

/**
 * Enhanced Implementation Plan Prompt
 */
export function getEnhancedImplementationPlanPrompt(
  config: PromptConfig
): string {
  const { userPrompt, context = "" } = config;

  return `Generate a high-density, multi-phase technical implementation plan for: ${userPrompt}

${context ? `CONTEXT:\n${context}\n` : ""}

CRITICAL: Start DIRECTLY with Phase 1. NO introductory roadmap text.

REQUIREMENTS:
1. Define 3-4 distinct technical phases (e.g., MVP Core, Advanced Features, Scale/Optimization).
2. For each phase, list specific technical milestones and deliverables.
3. Identify critical path dependencies.
4. Provide estimated development effort and complexity per phase.
`;
}

/**
 * Enhanced Product Overview Prompt
 */
export function getEnhancedProductOverviewPrompt(config: PromptConfig): string {
  const { userPrompt } = config;

  return `Generate a high-density, technical product overview for: ${userPrompt}

CRITICAL: Start DIRECTLY with the Product Value Proposition.

REQUIREMENTS:
1. Technical Product Vision (Engineering-first perspective).
2. Core Technical Pillar list (The 4-5 major technical problems being solved).
3. User Persona technical requirements (What do they actually need from the system?).
4. High-level feature-to-technology mapping.
`;
}
