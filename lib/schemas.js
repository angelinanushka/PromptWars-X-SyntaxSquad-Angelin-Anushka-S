import { Type } from "@google/genai";

export const mastermindSchema = {
  type: Type.OBJECT,
  properties: {
    creativeConcept: {
      type: Type.STRING,
      description: "High-level creative vision and thematic direction for the event.",
    },
    productionStrategy: {
      type: Type.STRING,
      description: "Operational strategy explaining pacing, guest flow, and staging.",
    },
    venueRecommendation: {
      type: Type.STRING,
      description: "Recommended venue configuration suitable for guest count and event type.",
    },
    activities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          category: { type: Type.STRING },
          targetCapacity: { type: Type.INTEGER },
          notes: { type: Type.STRING },
        },
        required: ["name", "category", "targetCapacity", "notes"],
      },
    },
    productionRequirements: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    schedule: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: "Unique short ID like T1, T2, T3." },
          title: { type: Type.STRING },
          phase: {
            type: Type.STRING,
            description: "One of: Pre-Production, Load-In & Setup, Live Show, Strike & Wrap.",
          },
          track: {
            type: Type.STRING,
            description: "Operational track such as Main Stage, Registration, Catering, Tech & AV, Logistics.",
          },
          startTime: {
            type: Type.STRING,
            description: "24-hour HH:MM format, e.g. 09:00.",
          },
          endTime: {
            type: Type.STRING,
            description: "24-hour HH:MM format, e.g. 10:30.",
          },
          durationMinutes: { type: Type.INTEGER },
          dependsOn: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "IDs of tasks that must finish before this task starts.",
          },
          leadRole: { type: Type.STRING },
          description: { type: Type.STRING },
          isOutdoor: { type: Type.BOOLEAN },
        },
        required: [
          "id",
          "title",
          "phase",
          "track",
          "startTime",
          "endTime",
          "durationMinutes",
          "dependsOn",
          "leadRole",
          "description",
          "isOutdoor",
        ],
      },
    },
    milestones: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          targetTime: { type: Type.STRING, description: "24-hour HH:MM format." },
          criteria: { type: Type.STRING },
        },
        required: ["id", "title", "targetTime", "criteria"],
      },
    },
    adaptationSummary: {
      type: Type.STRING,
      description: "Optional explanation of revisions made in response to audit or chaos disruption.",
    },
  },
  required: [
    "creativeConcept",
    "productionStrategy",
    "venueRecommendation",
    "activities",
    "productionRequirements",
    "schedule",
    "milestones",
  ],
};

export const workhorseSchema = {
  type: Type.OBJECT,
  properties: {
    executionSummary: {
      type: Type.STRING,
      description: "Concise execution and cost-allocation rationale.",
    },
    currency: {
      type: Type.STRING,
      description: "Currency code, e.g. INR.",
    },
    categories: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          name: { type: Type.STRING },
          rationale: { type: Type.STRING },
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                name: { type: Type.STRING },
                quantity: { type: Type.INTEGER },
                unitCost: { type: Type.NUMBER },
                allocatedAmount: {
                  type: Type.NUMBER,
                  description: "Must equal quantity * unitCost.",
                },
                priority: {
                  type: Type.STRING,
                  description: "Essential, High, or Optional.",
                },
                ownerRole: { type: Type.STRING },
              },
              required: [
                "id",
                "name",
                "quantity",
                "unitCost",
                "allocatedAmount",
                "priority",
                "ownerRole",
              ],
            },
          },
        },
        required: ["id", "name", "rationale", "items"],
      },
    },
    contingencyReserve: {
      type: Type.NUMBER,
      description: "Buffer amount held in reserve; total items + reserve must not exceed budget.",
    },
    checklist: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          task: { type: Type.STRING },
          phase: { type: Type.STRING },
          priority: {
            type: Type.STRING,
            description: "Critical, High, or Normal.",
          },
          ownerRole: { type: Type.STRING },
          dueWindow: { type: Type.STRING },
          dependencies: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          resourceNeeded: { type: Type.STRING },
        },
        required: [
          "id",
          "task",
          "phase",
          "priority",
          "ownerRole",
          "dueWindow",
          "dependencies",
          "resourceNeeded",
        ],
      },
    },
    resourceAssignments: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          role: { type: Type.STRING },
          headcount: { type: Type.INTEGER },
          responsibilities: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ["role", "headcount", "responsibilities"],
      },
    },
    adaptationSummary: {
      type: Type.STRING,
      description: "Optional explanation of revisions made in response to audit or chaos disruption.",
    },
  },
  required: [
    "executionSummary",
    "currency",
    "categories",
    "contingencyReserve",
    "checklist",
    "resourceAssignments",
  ],
};

export const devilsAdvocateSchema = {
  type: Type.OBJECT,
  properties: {
    approved: {
      type: Type.BOOLEAN,
      description: "True only when there are zero critical or high-severity blocking issues.",
    },
    auditScore: {
      type: Type.INTEGER,
      description: "Readiness score from 0 to 100.",
    },
    verdictSummary: {
      type: Type.STRING,
      description: "Independent audit verdict summarizing plan viability.",
    },
    issues: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          targetAgent: {
            type: Type.STRING,
            description: "One of: mastermind, workhorse, both.",
          },
          severity: {
            type: Type.STRING,
            description: "One of: critical, high, medium.",
          },
          category: {
            type: Type.STRING,
            description: "One of: budget, schedule, capacity, missing_task, resource, weather, operational.",
          },
          description: { type: Type.STRING },
          correctionInstruction: { type: Type.STRING },
        },
        required: [
          "id",
          "targetAgent",
          "severity",
          "category",
          "description",
          "correctionInstruction",
        ],
      },
    },
    risks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          severity: {
            type: Type.STRING,
            description: "One of: critical, high, medium, low.",
          },
          category: { type: Type.STRING },
          impact: { type: Type.STRING },
          mitigation: { type: Type.STRING },
          probability: {
            type: Type.STRING,
            description: "High, Medium, or Low.",
          },
        },
        required: ["id", "title", "severity", "category", "impact", "mitigation", "probability"],
      },
    },
  },
  required: ["approved", "auditScore", "verdictSummary", "issues", "risks"],
};
