import type { ActivityTypeId, JurisdictionId, OfficeTypeId } from './calculator-engine';
import { ROUTES } from './routes';

export interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<unknown> | unknown;
}

declare global {
  interface Navigator {
    modelContext?: {
      registerTool?: (tool: WebMcpToolDefinition) => void;
    };
  }
}

declare module 'react' {
  interface FormHTMLAttributes<T> {
    toolname?: string;
    tooldescription?: string;
  }
}

let registered = false;

const ALLOWED_ROUTES = new Set([
  '/',
  '/about/',
  '/services/',
  ROUTES.businessSetup,
  '/golden-visa/',
  '/cost-calculator/',
  '/blog/',
  '/contact-us/',
  '/privacy/',
  '/terms/',
]);

/**
 * Registers client-side WebMCP tools when navigator.modelContext is supported by the browser.
 */
export function registerKlayWebMcpTools(): void {
  if (registered || typeof navigator === 'undefined') return;
  const modelContext = navigator.modelContext;
  if (!modelContext || typeof modelContext.registerTool !== 'function') return;

  registered = true;

  modelContext.registerTool({
    name: 'estimate_uae_setup_cost',
    description:
      'Estimate first-year UAE company formation costs in AED and USD across Meydan, IFZA, DMCC, Dubai Mainland, and RAK ICC Offshore.',
    inputSchema: {
      type: 'object',
      properties: {
        jurisdiction: {
          type: 'string',
          enum: [
            'freezone-meydan',
            'freezone-ifza',
            'freezone-dmcc',
            'mainland-dubai',
            'offshore-rak',
          ],
          description: 'Target UAE jurisdiction identifier.',
        },
        activityType: {
          type: 'string',
          enum: ['consulting', 'commercial', 'ecommerce', 'industrial'],
          description: 'Primary commercial activity category.',
        },
        investorVisas: { type: 'integer', minimum: 0, maximum: 20 },
        employeeVisas: { type: 'integer', minimum: 0, maximum: 50 },
        officeType: {
          type: 'string',
          enum: ['flexi-desk', 'dedicated-desk', 'physical-office'],
        },
      },
      required: ['jurisdiction'],
    },
    execute: async (args) => {
      const { calculateSetupCost } = await import('./calculator-engine');
      return calculateSetupCost({
        jurisdiction: (args.jurisdiction as JurisdictionId) || 'freezone-meydan',
        activityType: (args.activityType as ActivityTypeId) || 'consulting',
        investorVisas: Math.max(0, Number(args.investorVisas ?? 1) || 0),
        employeeVisas: Math.max(0, Number(args.employeeVisas ?? 0) || 0),
        officeType: (args.officeType as OfficeTypeId) || 'flexi-desk',
        addOns: {
          corporateTax: false,
          bankAccount: false,
          amlCompliance: false,
          uaeWill: false,
        },
      });
    },
  });

  modelContext.registerTool({
    name: 'list_klay_services',
    description:
      'Return Klay Consultants UAE advisory services, contact details, office location, and key site URLs.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
    execute: () => ({
      name: 'Klay Consultants',
      telephone: '+971 56 229 2260',
      email: 'info@klayconsultants.com',
      address: 'Office No. 2522, The Exchange Tower, Business Bay, Dubai, UAE',
      pages: Array.from(ALLOWED_ROUTES),
    }),
  });

  modelContext.registerTool({
    name: 'navigate_klay_page',
    description: 'Navigate the browser to a Klay Consultants informational or calculator route.',
    inputSchema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          enum: Array.from(ALLOWED_ROUTES),
          description: 'Destination path on klayconsultants.com.',
        },
      },
      required: ['path'],
    },
    execute: (args) => {
      const target = String(args.path || '/');
      if (!ALLOWED_ROUTES.has(target)) {
        return { navigated: false, error: 'Unsupported route' };
      }
      window.location.assign(target);
      return { navigated: true, path: target };
    },
  });
}
