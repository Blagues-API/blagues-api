import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import stylistic from '@stylistic/eslint-plugin';
import unicorn from 'eslint-plugin-unicorn';
import node from 'eslint-plugin-n';

export default [
  {
    ignores: ['node_modules', 'dist', 'databases',
    ],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        project: './tsconfig.json',
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  stylistic.configs.customize({
    flat: true,
    indent: 2,
    semi: true,
    quoteProps: 'consistent-as-needed',
    arrowParens: true,
    braceStyle: '1tbs',
  }),
  ...tseslint.configs.stylistic,
  node.configs['flat/recommended-script'
  ],
  unicorn.configs['flat/all'
  ],
  {
    rules: {
      'no-async-promise-executor': 'warn',
      'no-promise-executor-return': 'warn',
      'max-nested-callbacks': ['warn',
        3,
      ],
      'no-return-await': 'off',
      '@typescript-eslint/return-await': 'warn',
      '@typescript-eslint/await-thenable': 'warn',
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/no-require-imports': 'off',
      '@typescript-eslint/ban-ts-comment': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': ['warn',
      ],
      '@typescript-eslint/consistent-type-definitions': [
        2, 'interface',
      ],

      '@typescript-eslint/no-misused-promises': ['error', { checksVoidReturn: false }],
      '@typescript-eslint/consistent-type-imports': [
        2,
        {
          prefer: 'type-imports',
          fixStyle: 'inline-type-imports',
        },
      ],
      // Using 'new' in variables is too constraining
      'unicorn/no-keyword-prefix': 'off',
      // null usage is acceptable in our context
      'unicorn/no-null': 'off',
      // We prefer concise code, replacing 'req' with 'request' is unnecessary
      'unicorn/prevent-abbreviations': 'off',
      // reduce() is a valuable feature that we want to keep using
      'unicorn/no-array-reduce': 'off',
      // We need utility functions for type fixing, can't enable this rule
      'unicorn/prefer-native-coercion-functions': 'off',
      // Incompatible with typed return values when using removeNull
      'unicorn/no-array-callback-reference': 'off',
      // We're not using ESM modules
      'unicorn/prefer-module': 'off',
      'n/no-missing-import': 'off',
      // Overrides
      'unicorn/numeric-separators-style': [
        2,
        {
          hexadecimal: {
            minimumDigits: 8,
          },
        },
      ],
      'unicorn/filename-case': [
        'error',
        {
          cases: {
            kebabCase: true,
            pascalCase: true,
          },
        },
      ],
    },
  },
];
