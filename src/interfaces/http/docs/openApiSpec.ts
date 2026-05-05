export const openApiSpec = {
  openapi: "3.1.0",
  info: {
    title: "AI Voice Agent API",
    version: "1.0.0",
    description:
      "Multi-tenant SaaS backend that powers AI-driven voice agents over phone calls. " +
      "Agents are configured per organisation and assigned to Twilio phone numbers. " +
      "Inbound calls are transcribed by Deepgram, reasoned by OpenAI, and spoken back via ElevenLabs.",
    contact: { name: "Litcode", url: "https://litcode.dev" },
  },
  servers: [{ url: "/", description: "Current server" }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "JWT obtained from POST /auth/login",
      },
    },
    schemas: {
      Error: {
        type: "object",
        required: ["code", "message"],
        properties: {
          code: { type: "string", example: "UNAUTHORIZED" },
          message: { type: "string", example: "Unauthorized" },
        },
      },
      Organization: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          name: { type: "string", example: "Acme Corp" },
          slug: { type: "string", example: "acme-corp" },
          businessInfo: { type: "object" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      User: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          email: { type: "string", format: "email" },
          name: { type: "string", nullable: true },
          organizationId: { type: "string", format: "uuid" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      Agent: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          organizationId: { type: "string", format: "uuid" },
          name: { type: "string", example: "Sales Agent" },
          systemPrompt: { type: "string" },
          voiceProvider: { type: "string", enum: ["ELEVENLABS", "OPENAI"], example: "ELEVENLABS" },
          voiceId: { type: "string", example: "EXAVITQu4vr4xnSDxMaL" },
          businessInfo: { type: "object" },
          goals: { type: "array", items: {} },
          tone: { type: "string", example: "professional" },
          isActive: { type: "boolean", example: true },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      AgentCreate: {
        type: "object",
        required: ["name", "systemPrompt", "voiceId"],
        properties: {
          name: { type: "string", minLength: 2, maxLength: 120, example: "Sales Agent" },
          systemPrompt: {
            type: "string", minLength: 20, maxLength: 8000,
            example: "You are a helpful sales agent for Acme Corp...",
          },
          voiceProvider: { type: "string", enum: ["ELEVENLABS", "OPENAI"], default: "ELEVENLABS" },
          voiceId: { type: "string", minLength: 1, maxLength: 120, example: "EXAVITQu4vr4xnSDxMaL" },
          businessInfo: { type: "object", default: {} },
          goals: { type: "array", items: {}, default: [] },
          tone: { type: "string", minLength: 2, maxLength: 80, default: "professional" },
        },
      },
      AgentUpdate: {
        type: "object",
        properties: {
          name: { type: "string", minLength: 2, maxLength: 120 },
          systemPrompt: { type: "string", minLength: 20, maxLength: 8000 },
          voiceProvider: { type: "string", enum: ["ELEVENLABS", "OPENAI"] },
          voiceId: { type: "string", minLength: 1, maxLength: 120 },
          businessInfo: { type: "object" },
          goals: { type: "array", items: {} },
          tone: { type: "string", minLength: 2, maxLength: 80 },
        },
      },
      Conversation: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          organizationId: { type: "string", format: "uuid" },
          agentId: { type: "string", format: "uuid" },
          channel: { type: "string", enum: ["VOICE", "WHATSAPP"] },
          status: { type: "string", enum: ["ACTIVE", "COMPLETED", "FAILED"] },
          externalId: { type: "string", nullable: true, example: "CAxxxxxxxxxxxxxxxx" },
          from: { type: "string", example: "+15551234567" },
          to: { type: "string", example: "+15559876543" },
          startedAt: { type: "string", format: "date-time" },
          endedAt: { type: "string", format: "date-time", nullable: true },
          durationSeconds: { type: "integer", example: 120 },
          tokenInput: { type: "integer", example: 400 },
          tokenOutput: { type: "integer", example: 200 },
          messageCount: { type: "integer", example: 8 },
          metadata: { type: "object" },
        },
      },
      ConversationWithMessages: {
        allOf: [
          { $ref: "#/components/schemas/Conversation" },
          {
            type: "object",
            properties: {
              messages: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    id: { type: "string", format: "uuid" },
                    role: { type: "string", enum: ["USER", "ASSISTANT", "SYSTEM", "TOOL"] },
                    content: { type: "string" },
                    tokens: { type: "integer" },
                    createdAt: { type: "string", format: "date-time" },
                  },
                },
              },
            },
          },
        ],
      },
      Lead: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          organizationId: { type: "string", format: "uuid" },
          conversationId: { type: "string", format: "uuid" },
          name: { type: "string", nullable: true, example: "Jane Doe" },
          phone: { type: "string", nullable: true, example: "+15551234567" },
          location: { type: "string", nullable: true, example: "New York, NY" },
          intent: { type: "string", nullable: true, example: "Request a demo" },
          urgency: { type: "string", nullable: true, example: "high" },
          raw: { type: "object" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      PhoneNumber: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          organizationId: { type: "string", format: "uuid" },
          agentId: { type: "string", format: "uuid", nullable: true },
          twilioSid: { type: "string", example: "PNxxxxxxxxxxxxxxxx" },
          e164: { type: "string", example: "+15559876543" },
          label: { type: "string", nullable: true, example: "Main sales line" },
          capabilities: { type: "object" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
    },
    responses: {
      Unauthorized: {
        description: "Missing or invalid JWT",
        content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
      },
      NotFound: {
        description: "Resource not found",
        content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
      },
      ValidationError: {
        description: "Request body failed schema validation",
        content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
      },
    },
  },
  security: [{ bearerAuth: [] }],
  tags: [
    { name: "Auth", description: "Registration and login" },
    { name: "Agents", description: "Manage AI voice agents" },
    { name: "Conversations", description: "Call and message history" },
    { name: "Leads", description: "AI-extracted lead data" },
    { name: "Numbers", description: "Twilio phone numbers" },
    { name: "Webhooks", description: "Twilio inbound webhooks (Twilio-signed requests only)" },
    { name: "System", description: "Health and diagnostics" },
  ],
  paths: {
    "/health": {
      get: {
        tags: ["System"],
        summary: "Health check",
        security: [],
        responses: {
          200: {
            description: "Service is healthy",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    ok: { type: "boolean", example: true },
                    service: { type: "string", example: "ai-voice-agent-saas-backend" },
                  },
                },
              },
            },
          },
        },
      },
    },

    // ─── Auth ─────────────────────────────────────────────────────────────────
    "/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Register a new organisation and admin user",
        security: [],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password", "organizationName"],
                properties: {
                  email: { type: "string", format: "email", example: "admin@acme.com" },
                  password: { type: "string", minLength: 10, example: "s3cret!pass" },
                  name: { type: "string", maxLength: 120, example: "Alice" },
                  organizationName: { type: "string", minLength: 2, maxLength: 120, example: "Acme Corp" },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: "Organisation and user created",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    token: { type: "string", example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." },
                    user: { $ref: "#/components/schemas/User" },
                    organization: { $ref: "#/components/schemas/Organization" },
                  },
                },
              },
            },
          },
          400: { $ref: "#/components/responses/ValidationError" },
        },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Log in and obtain a JWT",
        security: [],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", format: "email", example: "admin@acme.com" },
                  password: { type: "string", example: "s3cret!pass" },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "Successful login",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    token: { type: "string" },
                    user: { $ref: "#/components/schemas/User" },
                  },
                },
              },
            },
          },
          400: { $ref: "#/components/responses/ValidationError" },
          401: { $ref: "#/components/responses/Unauthorized" },
        },
      },
    },

    // ─── Agents ───────────────────────────────────────────────────────────────
    "/agents": {
      get: {
        tags: ["Agents"],
        summary: "List all agents for the authenticated organisation",
        responses: {
          200: {
            description: "Array of agents",
            content: {
              "application/json": {
                schema: { type: "array", items: { $ref: "#/components/schemas/Agent" } },
              },
            },
          },
          401: { $ref: "#/components/responses/Unauthorized" },
        },
      },
      post: {
        tags: ["Agents"],
        summary: "Create a new agent",
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/AgentCreate" } },
          },
        },
        responses: {
          201: {
            description: "Agent created",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Agent" } } },
          },
          400: { $ref: "#/components/responses/ValidationError" },
          401: { $ref: "#/components/responses/Unauthorized" },
        },
      },
    },
    "/agents/{id}": {
      patch: {
        tags: ["Agents"],
        summary: "Update an agent (partial update)",
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/AgentUpdate" } },
          },
        },
        responses: {
          200: {
            description: "Agent updated",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Agent" } } },
          },
          400: { $ref: "#/components/responses/ValidationError" },
          401: { $ref: "#/components/responses/Unauthorized" },
          404: { $ref: "#/components/responses/NotFound" },
        },
      },
    },

    // ─── Conversations ────────────────────────────────────────────────────────
    "/conversations": {
      get: {
        tags: ["Conversations"],
        summary: "List all conversations for the authenticated organisation",
        responses: {
          200: {
            description: "Array of conversations",
            content: {
              "application/json": {
                schema: { type: "array", items: { $ref: "#/components/schemas/Conversation" } },
              },
            },
          },
          401: { $ref: "#/components/responses/Unauthorized" },
        },
      },
    },
    "/conversations/{id}": {
      get: {
        tags: ["Conversations"],
        summary: "Get a conversation including its messages",
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
        ],
        responses: {
          200: {
            description: "Conversation with messages",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/ConversationWithMessages" } },
            },
          },
          401: { $ref: "#/components/responses/Unauthorized" },
          404: { $ref: "#/components/responses/NotFound" },
        },
      },
    },

    // ─── Leads ────────────────────────────────────────────────────────────────
    "/leads": {
      get: {
        tags: ["Leads"],
        summary: "List AI-extracted leads for the authenticated organisation",
        responses: {
          200: {
            description: "Array of leads",
            content: {
              "application/json": {
                schema: { type: "array", items: { $ref: "#/components/schemas/Lead" } },
              },
            },
          },
          401: { $ref: "#/components/responses/Unauthorized" },
        },
      },
    },

    // ─── Phone Numbers ────────────────────────────────────────────────────────
    "/numbers": {
      get: {
        tags: ["Numbers"],
        summary: "List Twilio phone numbers for the authenticated organisation",
        responses: {
          200: {
            description: "Array of phone numbers",
            content: {
              "application/json": {
                schema: { type: "array", items: { $ref: "#/components/schemas/PhoneNumber" } },
              },
            },
          },
          401: { $ref: "#/components/responses/Unauthorized" },
        },
      },
    },

    // ─── Webhooks ─────────────────────────────────────────────────────────────
    "/webhooks/twilio/voice": {
      post: {
        tags: ["Webhooks"],
        summary: "Twilio voice webhook — returns TwiML to connect the call to a Media Stream",
        security: [],
        requestBody: {
          required: true,
          content: {
            "application/x-www-form-urlencoded": {
              schema: {
                type: "object",
                required: ["CallSid", "From", "To"],
                properties: {
                  CallSid: { type: "string", example: "CAxxxxxxxxxxxxxxxx" },
                  From: { type: "string", example: "+15551234567" },
                  To: { type: "string", example: "+15559876543" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "TwiML XML response", content: { "text/xml": { schema: { type: "string" } } } },
          403: { description: "Invalid Twilio signature" },
        },
      },
    },
    "/webhooks/twilio/whatsapp": {
      post: {
        tags: ["Webhooks"],
        summary: "Twilio WhatsApp webhook — processes inbound messages and replies via AI",
        security: [],
        requestBody: {
          required: true,
          content: {
            "application/x-www-form-urlencoded": {
              schema: {
                type: "object",
                required: ["MessageSid", "From", "To"],
                properties: {
                  MessageSid: { type: "string", example: "SMxxxxxxxxxxxxxxxx" },
                  From: { type: "string", example: "whatsapp:+15551234567" },
                  To: { type: "string", example: "whatsapp:+15559876543" },
                  Body: { type: "string", example: "Hi, I need a quote" },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "Message processed",
            content: { "application/json": { schema: { type: "object", properties: { ok: { type: "boolean" } } } } },
          },
          403: { description: "Invalid Twilio signature" },
          404: { description: "WhatsApp number not configured" },
        },
      },
    },
  },
} as const;
