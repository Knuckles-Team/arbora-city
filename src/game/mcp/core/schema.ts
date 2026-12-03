// spec: CITY-CONTROL-R004.5
// JSON Schema generation — creates JSON schemas from TypeScript function signatures.

import type { JsonValue, JsonRpcResponse } from './types.js';

/**
 * Generates a JSON Schema object for a given set of parameters.
 * Maps TypeScript types to JSON Schema types.
 * <CITY-CONTROL-R004.5>
 */
export function generateSchema(
  parameters: Record<string, { type: string; description?: string }>,
): JsonRpcResponse {
  const properties: Record<string, unknown> = {};
  const required: string[] = [];

  for (const [name, param] of Object.entries(parameters)) {
    const schema = mapTypeToSchema(param.type);
    if (param.description) {
      schema.description = param.description;
    }
    properties[name] = schema;

    // Mark parameters without default as required
    if (!('default' in param)) {
      required.push(name);
    }
  }

  return {
    jsonrpc: '2.0' as const,
    result: {
      type: 'object',
      properties,
      required: required.length > 0 ? required : undefined,
      additionalProperties: false,
    } as JsonValue,
    id: 'schema',
  };
}

/**
 * Maps a TypeScript type string to a JSON Schema type object.
 * <CITY-CONTROL-R004.5>
 */
export function mapTypeToSchema(type: string): Record<string, unknown> {
  switch (type) {
    case 'string':
      return { type: 'string' };
    case 'number':
      return { type: 'number' };
    case 'boolean':
      return { type: 'boolean' };
    case 'integer':
      return { type: 'integer' };
    case 'array':
      return { type: 'array', items: {} };
    case 'object':
      return { type: 'object', properties: {}, additionalProperties: true };
    case 'null':
      return { type: 'null' };
    default:
      return { type: 'string' };
  }
}

/**
 * Validates params against a JSON Schema.
 * Returns a validation result with details on any errors.
 * <CITY-CONTROL-R004.5>
 */
export function validateAgainstSchema(
  params: JsonValue,
  schema: Record<string, unknown>,
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (schema.type === 'object' && typeof params !== 'object' || params === null) {
    errors.push('Parameters must be an object');
    return { valid: errors.length === 0, errors };
  }

  // Check required fields
  if ((schema.required as string[])?.length) {
    const obj = params as Record<string, unknown>;
    const required = schema.required as string[];
    for (const field of required) {
      if (!(field in obj) || obj[field] === undefined) {
        errors.push(`Missing required parameter: ${field}`);
      }
    }
  }

  // Check property types
  if (schema.properties && typeof params === 'object' && params !== null) {
    const obj = params as Record<string, unknown>;
    const props = schema.properties as Record<string, { type: string }>;
    for (const [name, propSchema] of Object.entries(props)) {
      if (name in obj) {
        const expectedType = propSchema.type;
        const actualType = getTypeName(obj[name]);
        if (expectedType && actualType !== expectedType) {
          errors.push(`Parameter '${name}': expected ${expectedType}, got ${actualType}`);
        }
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Gets the JSON Schema type name for a JavaScript value.
 * <CITY-CONTROL-R004.5>
 */
export function getTypeName(value: unknown): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

/**
 * Extracts schema from a tool's inputSchema field.
 * <CITY-CONTROL-R004.5>
 */
export function extractToolSchema(tool: { name: string; inputSchema: Record<string, unknown> }): Record<string, unknown> {
  return tool.inputSchema;
}
