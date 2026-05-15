module.exports = {
  // ... other ESLint configurations (e.g., parserOptions, extends, plugins)
  env: {
    browser: true,
    node: true,
    es2021: true,
  },
  parserOptions: {
    ecmaFeatures: {
      jsx: true,
    },
    ecmaVersion: 12,
    sourceType: 'module',
  },
  settings: {
    react: {
      version: 'detect', // or specify your React version, e.g., '18.2'
    },
  },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:react/jsx-runtime', // Recommended for React 17+ with new JSX transform
  ],
  plugins: [
    'react',
  ],
  rules: {
    // ... your existing rules
    'react/prop-types': 'off', // Often turned off for functional components with destructuring
  },
  globals: {
    // Declare __app_id, __firebase_config, and __initial_auth_token as global variables
    // 'writable': allows your code to assign new values to it (though usually they are read-only)
    // 'readonly': prevents your code from assigning new values to it
    __app_id: 'readonly',
    __firebase_config: 'readonly',
    __initial_auth_token: 'readonly',
  },
};