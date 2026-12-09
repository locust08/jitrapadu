import js from '@eslint/js'
import ts from 'typescript-eslint'

export default ts.config(
  { ignores: ['temp/**', 'dist/**', '.astro/**', '.wrangler/**', '.next/**', 'sites/**', 'src/scripts/shader-module.ts', '.superpowers/**', 'public/**', '**/*.d.ts'] },
  js.configs.recommended,
  ...ts.configs.recommended,
  // Tests read seeded content, whose shape is whatever the seed says it is.
  { files: ['tests/**'], rules: { '@typescript-eslint/no-explicit-any': 'off' } },
  { files: ['**/*.mjs'], languageOptions: { globals: { process: 'readonly', console: 'readonly', URL: 'readonly' } } },
)
