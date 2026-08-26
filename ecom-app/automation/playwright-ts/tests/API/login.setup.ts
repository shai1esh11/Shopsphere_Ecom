import { test, expect, request as playwrightRequest } from '@playwright/test';

const API_URL = process.env.API_URL || 'http://localhost:4000/api';

test('API login and save storage state', async () => {
  const apiContext = await playwrightRequest.newContext({
    baseURL: API_URL,
  });

  // Example login call
  const response = await apiContext.post('/auth/login', {
    data: {
      email: 'customer@shopsphere.test',
      password: 'Password123!',
    },
  });

response.statusText();
  expect(response.ok()).toBeTruthy();

  // Save cookies/localStorage from this API context
  await apiContext.storageState({ path: 'storageState.json' });

  await apiContext.dispose();
});
