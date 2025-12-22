import { generateJSON } from "../llm.service";
import { logger } from "../../utils/logger";
import { MermaidDiagram } from "../../interfaces";
import { SYSTEM_INSTRUCTION } from "./constants";
import { MERMAID_SYNTAX_GUIDELINES } from "../../utils/enhancedPrompts";

export class MermaidDiagramsService {
  public async generate(prompt: string): Promise<MermaidDiagram[]> {
    logger.info("Generating Mermaid diagrams");

    const diagramPrompt = `You are a technical architect specializing in system visualization and diagram creation. Generate comprehensive, professional Mermaid diagrams for the following system:

${prompt}

CRITICAL OUTPUT FORMAT:
- Return ONLY a valid JSON array
- NO markdown code blocks (no \`\`\`json)
- NO explanatory text before or after the JSON
- NO comments inside the JSON
- Use proper JSON escaping for newlines (\\n not actual newlines)

DIAGRAM REQUIREMENTS:

Generate 4-6 diagrams covering different aspects of the system:

1. **System Architecture Flowchart** (type: "flowchart")
   - Show all major components, services, and layers
   - Include external systems and integrations
   - Show data flow directions with arrows
   - Use subgraphs for logical grouping
   - Add colors for visual distinction (style nodes with fill colors)

2. **Database ER Diagram** (type: "er")
   - Show all database tables/entities
   - Include all relationships with proper cardinality (||--o{, ||--|{, }o--o{)
   - Show primary and foreign key relationships
   - Use clear, descriptive entity names

3. **API Request Flow Sequence Diagram** (type: "sequence")
   - Show the journey of a typical API request
   - Include all actors (Client, API Gateway, Services, Database)
   - Show request/response flow
   - Include authentication/authorization steps
   - Add notes for important logic

4. **Component Architecture Diagram** (type: "flowchart" or "class")
   - Show internal component structure
   - Display dependencies between components
   - Include main classes/modules
   - Show interfaces and abstractions

5. **Deployment Architecture** (type: "flowchart")
   - Show infrastructure components (servers, containers, load balancers)
   - Include cloud services (if applicable)
   - Show network boundaries and security zones
   - Display scaling and replication

6. **State Diagram** (type: "stateDiagram-v2") - Optional
   - Show state transitions for key business entities
   - Include all possible states
   - Show transition conditions

COLOR SCHEME RECOMMENDATIONS:
- Primary components: #4A90E2 (blue)
- Services: #50C878 (green)
- Databases: #FF6B6B (red)
- External systems: #FFD700 (gold)
- Security components: #9370DB (purple)
- Cache/Queue: #FF8C00 (orange)

RETURN FORMAT (EXACT STRUCTURE):
[
  {
    "type": "flowchart",
    "title": "System Architecture Overview",
    "description": "High-level architecture showing all major components and their interactions",
    "content": "graph TB\\n    A[Client] --> B[API Gateway]\\n    B --> C[Auth Service]\\n    B --> D[User Service]\\n    C --> E[(Database)]\\n    D --> E\\n    \\n    subgraph \\"Backend Services\\"\\n        C\\n        D\\n    end\\n    \\n    style A fill:#4A90E2,stroke:#333,stroke-width:2px\\n    style B fill:#50C878,stroke:#333,stroke-width:2px\\n    style E fill:#FF6B6B,stroke:#333,stroke-width:2px"
  },
  {
    "type": "er",
    "title": "Database Entity Relationship Diagram",
    "description": "Complete database schema showing all tables and their relationships",
    "content": "erDiagram\\n    USERS ||--o{ ORDERS : places\\n    USERS {\\n        uuid id PK\\n        string email UK\\n        string name\\n        timestamp created_at\\n    }\\n    ORDERS ||--|{ ORDER_ITEMS : contains\\n    ORDERS {\\n        uuid id PK\\n        uuid user_id FK\\n        decimal total\\n        string status\\n    }"
  },
  {
    "type": "sequence",
    "title": "User Authentication Flow",
    "description": "Sequence diagram showing the authentication process flow",
    "content": "sequenceDiagram\\n    participant C as Client\\n    participant G as API Gateway\\n    participant A as Auth Service\\n    participant D as Database\\n    \\n    C->>G: POST /api/v1/login\\n    G->>A: Validate credentials\\n    A->>D: Query user\\n    D-->>A: User data\\n    A-->>G: JWT Token\\n    G-->>C: 200 OK"
  },
  {
    "type": "flowchart",
    "title": "Deployment Architecture",
    "description": "Infrastructure and deployment topology",
    "content": "graph TB\\n    U[Users] --> LB[Load Balancer]\\n    LB --> A1[App Server 1]\\n    LB --> A2[App Server 2]\\n    A1 --> DB[(Primary DB)]\\n    A2 --> DB\\n    DB --> R[(Read Replica)]\\n    A1 --> C[Redis Cache]\\n    A2 --> C\\n    \\n    style LB fill:#50C878\\n    style DB fill:#FF6B6B\\n    style C fill:#FF8C00"
  }
]

Generate comprehensive, professional Mermaid diagrams. 

${MERMAID_SYNTAX_GUIDELINES}

Return ONLY the JSON array with no additional text.`;

    const schema = {
      type: "array",
      items: {
        type: "object",
        properties: {
          type: {
            type: "string",
            enum: [
              "flowchart",
              "er",
              "sequence",
              "class",
              "graph",
              "stateDiagram-v2",
            ],
          },
          title: { type: "string" },
          description: { type: "string" },
          content: { type: "string" },
        },
        required: ["type", "title", "content"],
      },
      minItems: 3,
    };

    try {
      const result = await generateJSON<MermaidDiagram[]>(
        diagramPrompt,
        schema,
        SYSTEM_INSTRUCTION
      );

      // Validate and clean the result
      if (!Array.isArray(result)) {
        logger.warn(
          "Mermaid diagrams result is not an array, attempting to parse"
        );
        return this.createFallbackDiagrams();
      }

      // Filter out invalid diagrams and ensure content exists
      const validDiagrams = result
        .filter(
          (diagram: any) =>
            diagram &&
            typeof diagram === "object" &&
            diagram.type &&
            diagram.title &&
            diagram.content &&
            typeof diagram.content === "string" &&
            diagram.content.trim().length > 20 && // Ensure substantial content
            this.isValidMermaidSyntax(diagram.content, diagram.type)
        )
        .map((diagram: any) => ({
          type: diagram.type || "flowchart",
          title: diagram.title || "Untitled Diagram",
          description: diagram.description || "",
          content: diagram.content.trim(),
        }));

      logger.info(
        { count: validDiagrams.length },
        "Valid Mermaid diagrams generated"
      );

      // If fewer than 3 valid diagrams, supplement with fallbacks
      if (validDiagrams.length < 3) {
        logger.warn(
          `Only ${validDiagrams.length} valid diagrams generated, adding fallbacks`
        );
        const fallbacks = this.createFallbackDiagrams();

        // Add fallbacks for missing diagram types
        const existingTypes = new Set(validDiagrams.map((d) => d.type));
        const missingFallbacks = fallbacks.filter(
          (f) => !existingTypes.has(f.type)
        );

        return [...validDiagrams, ...missingFallbacks].slice(0, 4);
      }

      return validDiagrams;
    } catch (error: any) {
      logger.error(
        { error: error.message, stack: error.stack },
        "Failed to generate Mermaid diagrams"
      );
      return this.createFallbackDiagrams();
    }
  }

  // Helper method to validate Mermaid syntax
  private isValidMermaidSyntax(content: string, type: string): boolean {
    try {
      // Basic validation checks
      if (!content || content.length < 20) return false;

      const trimmedContent = content.trim();

      // Check for common Mermaid keywords based on type
      const typeKeywords: Record<string, string[]> = {
        flowchart: ["graph", "flowchart", "-->", "---"],
        er: ["erDiagram", "||--o{", "||--|{", "}o--o{"],
        sequence: ["sequenceDiagram", "participant", "->>", "-->>"],
        class: ["classDiagram", "class ", "+", "-"],
        "stateDiagram-v2": ["stateDiagram-v2", "[*]", "-->"],
      };

      const keywords = typeKeywords[type] || [];
      const hasValidKeyword = keywords.some((keyword) =>
        trimmedContent.includes(keyword)
      );

      // Check for basic structure
      const hasNodes =
        /[A-Z]\[/.test(trimmedContent) ||
        /participant/.test(trimmedContent) ||
        /class /.test(trimmedContent);

      return hasValidKeyword || hasNodes;
    } catch (error) {
      return false;
    }
  }

  // Helper method to create fallback diagrams
  private createFallbackDiagrams(): MermaidDiagram[] {
    return [
      {
        type: "flowchart" as const,
        title: "System Architecture Overview",
        description: "High-level system architecture with core components",
        content: `graph TB
    Client[Client Application] --> Gateway[API Gateway]
    Gateway --> Auth[Authentication Service]
    Gateway --> API[Application Services]
    
    API --> Cache[(Redis Cache)]
    API --> Queue[Message Queue]
    API --> DB[(Primary Database)]
    
    DB --> Replica[(Read Replica)]
    
    subgraph "Backend Infrastructure"
        Auth
        API
        Cache
        Queue
        DB
    end
    
    style Client fill:#4A90E2,stroke:#333,stroke-width:2px,color:#fff
    style Gateway fill:#50C878,stroke:#333,stroke-width:2px,color:#fff
    style Auth fill:#9370DB,stroke:#333,stroke-width:2px,color:#fff
    style API fill:#4A90E2,stroke:#333,stroke-width:2px,color:#fff
    style DB fill:#FF6B6B,stroke:#333,stroke-width:2px,color:#fff
    style Cache fill:#FF8C00,stroke:#333,stroke-width:2px,color:#fff`,
      },
      {
        type: "er" as const,
        title: "Database Schema",
        description: "Entity relationship diagram showing core tables",
        content: `erDiagram
    USERS ||--o{ ORDERS : places
    USERS {
        uuid id PK
        string email UK
        string password_hash
        string name
        timestamp created_at
        timestamp updated_at
    }
    
    ORDERS ||--|{ ORDER_ITEMS : contains
    ORDERS {
        uuid id PK
        uuid user_id FK
        decimal total_amount
        string status
        timestamp created_at
    }
    
    PRODUCTS ||--o{ ORDER_ITEMS : "included_in"
    PRODUCTS {
        uuid id PK
        string name
        text description
        decimal price
        int stock_quantity
    }
    
    ORDER_ITEMS {
        uuid id PK
        uuid order_id FK
        uuid product_id FK
        int quantity
        decimal unit_price
    }`,
      },
      {
        type: "sequence" as const,
        title: "API Request Flow",
        description: "Typical API request processing sequence",
        content: `sequenceDiagram
    participant Client
    participant Gateway as API Gateway
    participant Auth as Auth Service
    participant Service as Application Service
    participant Cache as Redis Cache
    participant DB as Database
    
    Client->>Gateway: POST /api/v1/login
    Gateway->>Auth: Validate credentials
    Auth->>DB: Query user by email
    DB-->>Auth: User record
    Auth->>Auth: Verify password hash
    Auth->>Auth: Generate JWT token
    Auth-->>Gateway: Authentication token
    Gateway-->>Client: 200 OK {token, user}
    
    Note over Client,DB: Authenticated request flow
    
    Client->>Gateway: GET /api/v1/data (with token)
    Gateway->>Auth: Verify JWT token
    Auth-->>Gateway: Token valid
    Gateway->>Service: Process request
    Service->>Cache: Check cache
    
    alt Cache hit
        Cache-->>Service: Cached data
    else Cache miss
        Service->>DB: Query database
        DB-->>Service: Fresh data
        Service->>Cache: Update cache
    end
    
    Service-->>Gateway: Response data
    Gateway-->>Client: 200 OK {data}`,
      },
      {
        type: "flowchart" as const,
        title: "Deployment Architecture",
        description: "Infrastructure and deployment topology",
        content: `graph TB
    Users[End Users] --> CDN[CDN / CloudFront]
    CDN --> LB[Load Balancer]
    
    LB --> App1[App Server 1]
    LB --> App2[App Server 2]
    LB --> App3[App Server 3]
    
    App1 --> Cache[Redis Cluster]
    App2 --> Cache
    App3 --> Cache
    
    App1 --> Queue[Message Queue]
    App2 --> Queue
    App3 --> Queue
    
    App1 --> Primary[(Primary DB)]
    App2 --> Primary
    App3 --> Primary
    
    Primary --> Replica1[(Read Replica 1)]
    Primary --> Replica2[(Read Replica 2)]
    
    Queue --> Worker1[Background Worker 1]
    Queue --> Worker2[Background Worker 2]
    
    Worker1 --> Primary
    Worker2 --> Primary
    
    subgraph "Application Tier"
        App1
        App2
        App3
    end
    
    subgraph "Data Tier"
        Primary
        Replica1
        Replica2
        Cache
    end
    
    subgraph "Processing Tier"
        Queue
        Worker1
        Worker2
    end
    
    style Users fill:#4A90E2,stroke:#333,stroke-width:2px
    style LB fill:#50C878,stroke:#333,stroke-width:2px
    style Primary fill:#FF6B6B,stroke:#333,stroke-width:2px
    style Cache fill:#FF8C00,stroke:#333,stroke-width:2px
    style Queue fill:#9370DB,stroke:#333,stroke-width:2px`,
      },
    ];
  }
}
