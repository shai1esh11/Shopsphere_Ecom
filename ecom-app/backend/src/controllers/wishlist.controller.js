import { prisma } from '../config/db.js';

export async function getWishlist(req, res, next) {
  try {
    const items = await prisma.wishlistItem.findMany({
      where: { userId: req.user.id },
      include: { product: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

export async function addToWishlist(req, res, next) {
  try {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'productId is required' });
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) return res.status(404).json({ error: 'NOT_FOUND', message: 'Product not found' });

    const item = await prisma.wishlistItem.upsert({
      where: { userId_productId: { userId: req.user.id, productId } },
      update: {},
      create: { userId: req.user.id, productId },
    });
    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
}

export async function removeFromWishlist(req, res, next) {
  try {
    const { itemId } = req.params;
    const item = await prisma.wishlistItem.findUnique({ where: { id: itemId } });
    if (!item || item.userId !== req.user.id) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Wishlist item not found' });
    }
    await prisma.wishlistItem.delete({ where: { id: itemId } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
