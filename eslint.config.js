const nextConfig = require('eslint-config-next');

const baseConfig = [...nextConfig];

baseConfig[1] = {
  ...baseConfig[1],
  rules: {
    ...baseConfig[1].rules,
    '@typescript-eslint/no-unused-vars': ['error'],
    '@typescript-eslint/no-explicit-any': 'error',
  },
};

module.exports = [
  ...baseConfig,
  {
    files: ['**/*.{js,jsx,ts,tsx,mjs,cjs}'],
    rules: {
      'no-console': 'warn',
      'no-unused-vars': 'off',
    },
  },
];
