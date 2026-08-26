/**
 * Deterministic-ish test data generation. Using a timestamp/random suffix
 * keeps parallel test runs from colliding on unique fields like email.
 */
export function uniqueEmail(prefix = 'automation'): string {
  const stamp = Date.now();
  const rand = Math.floor(Math.random() * 10000);
  return `${prefix}+${stamp}${rand}@shopsphere.test`;
}

export function newCustomer() {
  const email = uniqueEmail('newuser');
  return {
    firstName: 'Auto',
    lastName: 'Mated',
    email,
    password: 'Password123!',
  };
}

export const KNOWN_CUSTOMER = {
  email: process.env.CUSTOMER_EMAIL || 'customer@shopsphere.test',
  password: process.env.CUSTOMER_PASSWORD || 'Password123!',
};

export const KNOWN_ADMIN = {
  email: process.env.ADMIN_EMAIL || 'admin@shopsphere.test',
  password: process.env.ADMIN_PASSWORD || 'Password123!',
};

export const SAMPLE_ADDRESS = {
  fullName: 'Auto Mated',
  line1: '500 Test Automation Ave',
  city: 'Springfield',
  state: 'IL',
  postalCode: '62701',
  country: 'USA',
};
