import { generateTextWithOrchestrator } from "../llm.service";
import { RequestPriority } from "../llm/requestQueue.service";
import { logger } from "../../utils/logger";
import { SYSTEM_INSTRUCTION } from "./constants";

export class SystemArchitectureService {
  public async generate(userPrompt: string): Promise<string> {
    logger.info("Generating system architecture document");

    const architecturePrompt = `You are a Principal Software Architect with 15+ years of experience designing scalable, production-grade systems. Create a comprehensive, professional system architecture document for the following requirements:

${userPrompt}

CRITICAL FORMATTING REQUIREMENTS:
- Use clean, professional markdown formatting
- Use ## for main sections, ### for subsections, #### for detailed points
- Use bullet points (-) for lists, numbered lists (1.) for sequential steps
- Use **bold** for emphasis on key terms and technologies
- Use \`code blocks\` for technology names, code snippets, and technical terms
- Use > blockquotes for important notes or warnings
- Keep paragraphs concise (2-4 sentences max)
- Include blank lines between sections for readability
- NO generic or vague descriptions - be specific and actionable

DOCUMENT STRUCTURE:

## 1. Executive Summary
Write a compelling 3-4 sentence overview that captures:
- What the system does and its primary purpose
- Who the target users are
- The core business value it provides
- Key differentiators or unique aspects

## 2. System Architecture Overview

### 2.1 Architecture Pattern
Specify the architectural style and justify your choice:
- **Pattern Used**: (e.g., Microservices, Monolithic, Event-Driven, Serverless, Hybrid)
- **Rationale**: Explain why this pattern fits the requirements (scalability needs, team size, complexity, time-to-market)
- **Trade-offs**: Acknowledge the trade-offs of this choice

### 2.2 High-Level Architecture
Describe the system's structure:
- Major layers (presentation, business logic, data, infrastructure)
- Key subsystems and their boundaries
- Integration points with external systems
- Data flow between components

### 2.3 Core Architectural Principles
List 4-6 guiding principles such as:
- Separation of concerns
- Scalability-first design
- Security by design
- Fail-fast and graceful degradation
- etc.

## 3. Technology Stack

### 3.1 Frontend Technologies
List specific technologies with versions and justifications:
- **Framework**: (e.g., React 18.x, Vue 3.x, Angular 17.x)
- **State Management**: (e.g., Redux Toolkit, Zustand, Pinia)
- **UI Library**: (e.g., Material-UI v5, Tailwind CSS v3)
- **Build Tools**: (e.g., Vite 5.x, Webpack 5.x)
- **Justification**: Why these specific choices for this project

### 3.2 Backend Technologies
- **Runtime/Language**: (e.g., Node.js 20.x LTS, Python 3.11, Java 17)
- **Framework**: (e.g., Express 4.x, FastAPI, Spring Boot 3.x)
- **API Protocol**: (REST, GraphQL, gRPC, or hybrid)
- **Authentication**: (e.g., JWT with refresh tokens, OAuth 2.0, Passport.js)
- **Validation**: (e.g., Zod, Joi, class-validator)
- **Justification**: Why these choices align with requirements

### 3.3 Database & Data Storage
- **Primary Database**: (e.g., PostgreSQL 16.x, MongoDB 7.x, MySQL 8.x)
- **Caching Layer**: (e.g., Redis 7.x, Memcached)
- **File Storage**: (e.g., AWS S3, Azure Blob Storage, MinIO)
- **Search Engine**: (e.g., Elasticsearch, Algolia) - if needed
- **Message Queue**: (e.g., RabbitMQ, Apache Kafka, AWS SQS) - if needed
- **Justification**: Data modeling needs, scalability, consistency requirements

### 3.4 Infrastructure & DevOps
- **Cloud Provider**: (e.g., AWS, Google Cloud, Azure, DigitalOcean)
- **Containerization**: (e.g., Docker, Podman)
- **Orchestration**: (e.g., Kubernetes, Docker Swarm, AWS ECS)
- **CI/CD**: (e.g., GitHub Actions, GitLab CI, Jenkins)
- **Infrastructure as Code**: (e.g., Terraform, AWS CloudFormation, Pulumi)
- **Monitoring**: (e.g., Datadog, New Relic, Prometheus + Grafana)
- **Logging**: (e.g., ELK Stack, CloudWatch, Splunk)

## 4. System Components

### 4.1 Component Breakdown
For each major component, provide:

**Component Name: [e.g., User Service]**
- **Purpose**: Clear description of what it does
- **Responsibilities**: Specific functions and business logic it handles
- **Technologies**: Specific tech stack for this component
- **Database**: Which database(s) it uses
- **APIs Exposed**: Key endpoints it provides
- **Dependencies**: What other components it relies on
- **Scalability**: How this component scales

(Repeat for each major component - aim for 5-10 components)

### 4.2 Component Interaction
Describe how components communicate:
- Synchronous communication (REST APIs, gRPC)
- Asynchronous communication (message queues, event streams)
- Data sharing patterns
- API gateway/service mesh usage

## 5. Data Architecture

### 5.1 Data Flow
Describe the journey of data through the system:
- Data ingestion/entry points
- Processing and transformation steps
- Storage strategy
- Data retrieval patterns
- Data archival/deletion

### 5.2 Database Strategy
- Schema design approach (normalized, denormalized, hybrid)
- Partitioning/sharding strategy (if applicable)
- Replication setup (master-slave, multi-master)
- Backup and disaster recovery
- Data migration strategy

### 5.3 Caching Strategy
- What data gets cached (hot data, computed results, session data)
- Cache invalidation strategy
- TTL policies
- Cache warming approach

## 6. Security Architecture

### 6.1 Authentication & Authorization
- **Authentication Method**: (e.g., JWT, OAuth 2.0, SAML)
- **Session Management**: Token storage, refresh mechanism, expiration
- **Authorization Model**: (RBAC, ABAC, custom)
- **Password Policy**: Complexity, hashing algorithm (bcrypt, Argon2)

### 6.2 API Security
- Rate limiting strategy
- Input validation and sanitization
- SQL injection prevention
- XSS/CSRF protection
- CORS configuration
- API versioning and deprecation

### 6.3 Data Protection
- Encryption at rest (database, file storage)
- Encryption in transit (TLS 1.3, certificate management)
- Sensitive data handling (PII, payment data)
- Data masking/anonymization
- Audit logging

### 6.4 Compliance & Privacy
- Relevant compliance standards (GDPR, HIPAA, PCI-DSS, SOC 2)
- Data retention policies
- Right to deletion/portability
- Privacy by design principles

## 7. Scalability & Performance

### 7.1 Scalability Strategy
- **Horizontal Scaling**: Which components scale horizontally, auto-scaling rules
- **Vertical Scaling**: When/why vertical scaling is used
- **Database Scaling**: Read replicas, sharding, connection pooling
- **Stateless Design**: How statelessness is maintained
- **Load Distribution**: Load balancer configuration, health checks

### 7.2 Performance Optimization
- **Frontend**: Code splitting, lazy loading, CDN usage, image optimization
- **Backend**: Connection pooling, query optimization, indexing strategy
- **Caching**: Multi-level caching (browser, CDN, application, database)
- **Asynchronous Processing**: Background jobs, worker queues
- **Database**: Query optimization, indexing, materialized views

### 7.3 Performance Targets
Define specific SLAs:
- API response time targets (e.g., p95 < 200ms, p99 < 500ms)
- Database query performance (e.g., 95% of queries < 50ms)
- Page load time (e.g., FCP < 1.5s, LCP < 2.5s)
- Uptime target (e.g., 99.9% availability)
- Concurrent user capacity

## 8. Infrastructure & Deployment

### 8.1 Environment Strategy
- **Development**: Local setup, Docker Compose
- **Staging**: Near-production environment for testing
- **Production**: High-availability setup, multiple regions/zones

### 8.2 Deployment Architecture
- Deployment model (blue-green, canary, rolling updates)
- Container orchestration setup
- Service mesh (if applicable)
- API gateway configuration
- Database migration strategy

### 8.3 High Availability
- Multi-AZ/region deployment
- Database replication and failover
- Backup strategy (frequency, retention, testing)
- Disaster recovery plan (RPO, RTO targets)
- Circuit breakers and fallback mechanisms

### 8.4 Monitoring & Observability
- **Metrics**: System metrics, business metrics, custom metrics
- **Logging**: Centralized logging, log levels, retention
- **Tracing**: Distributed tracing setup (if microservices)
- **Alerting**: Alert rules, escalation policies, on-call rotation
- **Dashboards**: Key dashboards for different stakeholders

## 9. Development Workflow

### 9.1 CI/CD Pipeline
- Code commit triggers
- Automated testing stages (unit, integration, e2e)
- Security scanning (SAST, DAST, dependency scanning)
- Build and artifact generation
- Deployment automation
- Rollback procedures

### 9.2 Testing Strategy
- Unit testing (target coverage %)
- Integration testing approach
- End-to-end testing tools and scope
- Performance testing strategy
- Security testing (penetration testing, vulnerability scanning)

### 9.3 Code Quality
- Code review process
- Linting and formatting standards
- Static analysis tools
- Documentation requirements

## 10. Technical Debt & Future Considerations

### 10.1 Known Limitations
- Current technical constraints
- Areas requiring future refactoring
- Scalability bottlenecks to address

### 10.2 Future Enhancements
- Planned architectural improvements
- Technology upgrades on the roadmap
- New features requiring architectural changes

### 10.3 Risk Mitigation
- Key technical risks identified
- Mitigation strategies for each risk
- Monitoring for early warning signs

---

**Notes:**
- Be specific with technology versions (e.g., Node.js 20.x, not just "Node.js")
- Justify every major technology choice with concrete reasons
- Include actual numbers for performance targets and scaling thresholds
- Provide actionable insights, not generic advice
- Consider the specific requirements in the user's prompt
- Tailor the complexity to match the project scope (don't over-engineer small projects)

Generate a professional, detailed architecture document following this structure. Make it production-ready and actionable.`;

    try {
      const architecture = await generateTextWithOrchestrator(
        architecturePrompt,
        SYSTEM_INSTRUCTION,
        0.7,
        8192,
        RequestPriority.HIGH // System architecture is high priority
      );

      if (!architecture || architecture.trim().length < 500) {
        throw new Error(
          "Generated architecture document is too short or empty"
        );
      }

      logger.info("Successfully generated system architecture document");
      return architecture;
    } catch (error: any) {
      logger.error("Failed to generate system architecture", error);
      throw new Error(
        `System architecture generation failed: ${error.message}`
      );
    }
  }
}
