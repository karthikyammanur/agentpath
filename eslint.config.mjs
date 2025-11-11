import '@rushstack/eslint-patch/modern-module-resolution.js';
import next from 'eslint-config-next';

export default [
  ...next(),
  {
    ignores: ['.next/**', 'node_modules/**', 'dist/**'],
  },
];
