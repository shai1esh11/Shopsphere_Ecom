import { APIRequestContext, request } from '@playwright/test';

const API_URL = process.env.API_URL || 'http://localhost:4000/api';

/**
 * Thin wrapper around Playwright's APIRequestContext for talking directly to
 * the backend — used to seed/reset state and to log in "for free" without
 * walking the UI login form on every test (keeps UI specs fast and focused
 * on the thing they're actually testing).
 */
export class ApiHelper {
  static async create(): Promise<APIRequestContext> {
    return request.newContext({ baseURL: API_URL });
  }

  static async login(api: APIRequestContext, email: string, password: string) {
    const res = await api.post('/auth/login', { data: { email, password } });
    if (!res.ok()) {
      throw new Error(`Login failed for ${email}: ${res.status()} ${await res.text()}`);
    }
    return res.json() as Promise<{
      user: { id: string; email: string; role: string };
      accessToken: string;
      refreshToken: string;
    }>;
  }

  static async signup(api: APIRequestContext, payload: { firstName: string; lastName: string; email: string; password: string }) {
    const res = await api.post('/auth/signup', { data: payload });
    if (!res.ok()) {
      throw new Error(`Signup failed: ${res.status()} ${await res.text()}`);
    }
    return res.json();
  }

  static async resetDatabase(api: APIRequestContext) {
    const res = await api.post('/test/reset');
    if (!res.ok()) {
      throw new Error(`Database reset failed: ${res.status()}`);
    }
  }

  static async purgeCartsAndOrders(api: APIRequestContext) {
    await api.post('/test/purge-carts-orders');
  }

  static async getFirstProductSlug(api: APIRequestContext): Promise<string> {
    const res = await api.get('/products?pageSize=1');
    const data = await res.json();
    return data.items[0].slug;
  }
}
