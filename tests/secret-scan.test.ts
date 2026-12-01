import { describe, expect, it } from 'vitest';
import { scan } from '../scripts/secret-scan';

describe('secret scan (review 2026-12-01)', () => {
  it('flags credential shapes', () => {
    expect(scan('-----BEGIN OPENSSH PRIVATE KEY-----')).toContain('private key');
    expect(scan(`token = "${'ghp_'}${'aB3'.repeat(12)}"`)).toContain('GitHub token');
    expect(scan(`AKIA${'A'.repeat(16)}`)).toContain('AWS access key');
  });
  it('ignores ordinary text and published documentation examples', () => {
    expect(scan('The token bucket algorithm limits a rate.')).toEqual([]);
    expect(scan('AWS example key AKIAIOSFODNN7EXAMPLE')).toEqual([]);
  });
});
