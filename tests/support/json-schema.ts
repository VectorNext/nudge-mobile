/**
 * Checks a value against the nudge schema, for the tests.
 *
 * It understands the keywords tokens/nudge.schema.json uses and no others,
 * and it throws on a keyword it does not know, so a new one in the schema
 * fails the tests until it is handled here. `format` is the one keyword it
 * skips: the schema pairs `format: uri` with a pattern, and the pattern is
 * checked.
 */
type Schema = Record<string, unknown>;

const KNOWN = new Set([
  '$schema',
  '$id',
  '$defs',
  '$ref',
  'type',
  'const',
  'enum',
  'required',
  'properties',
  'additionalProperties',
  'items',
  'minItems',
  'maxItems',
  'minLength',
  'maxLength',
  'minimum',
  'maximum',
  'pattern',
  'format',
  'oneOf',
]);

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function matchesType(type: unknown, value: unknown): boolean {
  switch (type) {
    case 'object':
      return isObject(value);
    case 'array':
      return Array.isArray(value);
    case 'string':
      return typeof value === 'string';
    case 'boolean':
      return typeof value === 'boolean';
    case 'integer':
      return typeof value === 'number' && Number.isInteger(value);
    default:
      throw new Error(`The test validator does not know the type "${String(type)}".`);
  }
}

/** The problems with a value, each with the path to it. An empty list means it is valid. */
export function validate(root: Schema, value: unknown): string[] {
  const resolve = (ref: string): Schema => {
    const name = /^#\/\$defs\/(\w+)$/.exec(ref)?.[1];
    const definition = name === undefined ? undefined : (root.$defs as Record<string, Schema>)[name];

    if (definition === undefined) {
      throw new Error(`The test validator cannot follow "${ref}".`);
    }

    return definition;
  };

  const check = (schema: Schema, item: unknown, path: string): string[] => {
    for (const keyword of Object.keys(schema)) {
      if (!KNOWN.has(keyword)) {
        throw new Error(`The test validator does not know the keyword "${keyword}".`);
      }
    }

    if (typeof schema.$ref === 'string') {
      return check(resolve(schema.$ref), item, path);
    }

    if (Array.isArray(schema.oneOf)) {
      const matches = (schema.oneOf as Schema[]).filter(
        (option) => check(option, item, path).length === 0
      );

      return matches.length === 1
        ? []
        : [`${path}: matches ${matches.length} of the allowed shapes, and must match one`];
    }

    const problems: string[] = [];

    if ('const' in schema && item !== schema.const) {
      problems.push(`${path}: must be ${JSON.stringify(schema.const)}`);
    }

    if (Array.isArray(schema.enum) && !schema.enum.includes(item)) {
      problems.push(`${path}: ${JSON.stringify(item)} is not one of the allowed values`);
    }

    if ('type' in schema && !matchesType(schema.type, item)) {
      return [...problems, `${path}: must be of type ${String(schema.type)}`];
    }

    if (typeof item === 'string') {
      if (typeof schema.minLength === 'number' && item.length < schema.minLength) {
        problems.push(`${path}: is shorter than ${schema.minLength}`);
      }

      if (typeof schema.maxLength === 'number' && item.length > schema.maxLength) {
        problems.push(`${path}: is longer than ${schema.maxLength}`);
      }

      if (typeof schema.pattern === 'string' && !new RegExp(schema.pattern).test(item)) {
        problems.push(`${path}: does not match ${schema.pattern}`);
      }
    }

    if (typeof item === 'number') {
      if (typeof schema.minimum === 'number' && item < schema.minimum) {
        problems.push(`${path}: is below ${schema.minimum}`);
      }

      if (typeof schema.maximum === 'number' && item > schema.maximum) {
        problems.push(`${path}: is above ${schema.maximum}`);
      }
    }

    if (Array.isArray(item)) {
      if (typeof schema.minItems === 'number' && item.length < schema.minItems) {
        problems.push(`${path}: has fewer than ${schema.minItems} items`);
      }

      if (typeof schema.maxItems === 'number' && item.length > schema.maxItems) {
        problems.push(`${path}: has more than ${schema.maxItems} items`);
      }

      if (isObject(schema.items)) {
        item.forEach((entry, index) => {
          problems.push(...check(schema.items as Schema, entry, `${path}[${index}]`));
        });
      }
    }

    if (isObject(item)) {
      const properties = (schema.properties ?? {}) as Record<string, Schema>;

      for (const name of (schema.required ?? []) as string[]) {
        if (!(name in item)) {
          problems.push(`${path}: is missing "${name}"`);
        }
      }

      for (const [name, entry] of Object.entries(item)) {
        if (name in properties) {
          problems.push(...check(properties[name], entry, `${path}.${name}`));
        } else if (schema.additionalProperties === false) {
          problems.push(`${path}: has "${name}", which the schema does not allow`);
        }
      }
    }

    return problems;
  };

  return check(root, value, '$');
}
