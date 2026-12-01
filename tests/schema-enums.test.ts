/** TypeScript enums and JSON Schema enums are written twice: they must agree (review 2026-12-01). */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { DOMAINS, PROVENANCE_TYPES, UNIVERSES } from '@chronosilicon/ontology';

const common = JSON.parse(readFileSync('schemas/common.schema.json', 'utf8')) as { $defs: Record<string, { enum?: string[] }> };
const sorted = (xs: readonly string[]) => [...xs].sort();

describe('ontology enums match the JSON schemas', () => {
  it('domains', () => expect(sorted(common.$defs['domain']!.enum!)).toEqual(sorted(DOMAINS)));
  it('provenance types', () => expect(sorted(common.$defs['provenanceType']!.enum!)).toEqual(sorted(PROVENANCE_TYPES)));
  it('universes', () => expect(sorted(common.$defs['universe']!.enum!)).toEqual(sorted(UNIVERSES)));
});
