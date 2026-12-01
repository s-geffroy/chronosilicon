import tseslint from 'typescript-eslint';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';

export default tseslint.config(
  { ignores: ['**/node_modules/**', '**/dist/**', '.cache/**', 'playwright-report/**', 'test-results/**', 'specs/**', '.claude/**',
    // Third-party audit evidence (auditor's probes), kept byte-identical: not project code.
    'docs/audits/**/probes/**'] },
  ...tseslint.configs.strict,
  ...svelte.configs['flat/recommended'],
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      'no-console': 'off',
      // Justified (GEN-04, review 2026-12-01): `!` is used after lookups whose presence is checked
      // by the data pipeline invariants (ids resolved at build time) or by a preceding guard;
      // noUncheckedIndexedAccess stays on, so every other access is checked by the compiler.
      '@typescript-eslint/no-non-null-assertion': 'off',
    },
  },
  // Type-aware rules where a mistake is silent at run time (GEN-04, review 2026-12-01).
  {
    files: ['**/*.ts'],
    ignores: ['**/*.svelte.ts', 'apps/web/vite.config.ts', 'playwright.config.ts', 'eslint.config.js', 'docs/**'],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
    },
  },
  {
    files: ['**/*.svelte', '**/*.svelte.ts'],
    languageOptions: { parserOptions: { parser: tseslint.parser, extraFileExtensions: ['.svelte'] } },
  },
  {
    files: ['tests/**/*.ts'],
    rules: { '@typescript-eslint/no-explicit-any': 'off', '@typescript-eslint/no-dynamic-delete': 'off' },
  },
);
