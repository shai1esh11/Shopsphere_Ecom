import { prisma } from '../config/db.js';

export async function listAddresses(req, res, next) {
  try {
    const addresses = await prisma.address.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: 'desc' } });
    res.json({ addresses });
  } catch (err) {
    next(err);
  }
}

export async function createAddress(req, res, next) {
  try {
    const { fullName, line1, line2, city, state, postalCode, country, isDefault } = req.body;
    if (!fullName || !line1 || !city || !state || !postalCode || !country) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Missing required address fields' });
    }
    if (isDefault) {
      await prisma.address.updateMany({ where: { userId: req.user.id }, data: { isDefault: false } });
    }
    const address = await prisma.address.create({
      data: { userId: req.user.id, fullName, line1, line2, city, state, postalCode, country, isDefault: !!isDefault },
    });
    res.status(201).json({ address });
  } catch (err) {
    next(err);
  }
}
