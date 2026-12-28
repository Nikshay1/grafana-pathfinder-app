export interface EligibilityContext {
  userRole: string;
  platform: string;
  source: string;
}

type Criterion = (expected: unknown, context: EligibilityContext) => boolean;

const includes = (expected: unknown, actual: string) => Array.isArray(expected) && expected.includes(actual);

const CRITERIA: ReadonlyMap<string, Criterion> = new Map<string, Criterion>([
  ['userRole', (expected, { userRole }) => expected === userRole],
  ['userRoleIn', (expected, { userRole }) => includes(expected, userRole)],
  ['targetPlatform', (expected, { platform }) => expected === platform],
  ['targetPlatformIn', (expected, { platform }) => includes(expected, platform)],
  ['source', (expected, { source }) => expected === source],
  ['sourceIn', (expected, { source }) => includes(expected, source)],
  [
    'and',
    (expected, context) =>
      Array.isArray(expected) && expected.length > 0 && expected.every((node) => meetsRequirements(node, context)),
  ],
]);

/** Fails closed: a malformed gate or an unknown criterion is never met. */
export function meetsRequirements(requires: unknown, context: EligibilityContext): boolean {
  if (requires === null || typeof requires !== 'object') {
    return false;
  }
  const criteria = Object.entries(requires);
  return criteria.length > 0 && criteria.every(([key, expected]) => CRITERIA.get(key)?.(expected, context) ?? false);
}
