import type { TemplateContext } from '../utils/templates.js';

export function generateCommitlintConfig(context: TemplateContext): string {
  return `/** @type {import('@commitlint/types').UserConfig} */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Subject must be lowercase
    'subject-case': [
      2,
      'never',
      ['sentence-case', 'start-case', 'pascal-case', 'upper-case'],
    ],

    // Subject must not end with a period
    'subject-full-stop': [2, 'never', ['.']],

    // Subject max length: 72 characters
    'subject-max-length': [2, 'always', 72],

    // Valid commit types
    'type-enum': [
      2,
      'always',
      [
        'feat',
        'fix',
        'docs',
        'style',
        'refactor',
        'test',
        'build',
        'ci',
        'chore',
        'revert',
      ],
    ],

    // Type must be lowercase
    'type-case': [2, 'always', 'lower-case'],

    // Type cannot be empty
    'type-empty': [2, 'never'],

    // Type max length: 10 characters
    'type-max-length': [2, 'always', 10],

    // Body max line length: 100 characters
    'body-max-line-length': [2, 'always', 100],

    // Footer max line length: 100 characters
    'footer-max-line-length': [2, 'always', 100],

    // Header max length: 100 characters
    'header-max-length': [2, 'always', 100],
  },
};
`;
}
