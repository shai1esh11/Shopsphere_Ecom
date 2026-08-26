import { execSync } from 'node:child_process';
import { prisma } from '../config/db.js';

// NON-PRODUCTION ONLY. Gives automation suites (Playwright + RestAssured) a
// deterministic way to reset/seed the database before or between test runs,
// and to fetch a ready-made auth token without walking the UI login flow.

export async function resetDatabase(req, res, next) {
  try {
    execSync('node prisma/seed.js', { stdio: 'inherit', cwd: process.cwd() });
    res.json({ status: 'ok', message: 'Database reset and reseeded' });
  } catch (err) {
    next(err);
  }
}

export async function testHealth(req, res) {
  res.json({ status: 'ok', env: process.env.NODE_ENV });
}

export async function purgeCartsAndOrders(req, res, next) {
  try {
    await prisma.orderItem.deleteMany();
    await prisma.order.deleteMany();
    await prisma.cartItem.deleteMany();
    res.json({ status: 'ok', message: 'Carts and orders purged' });
  } catch (err) {
    next(err);
  }
}
