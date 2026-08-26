import { prisma } from '../config/db.js';

async function getCartWithTotals(userId) {
  const items = await prisma.cartItem.findMany({
    where: { userId },
    include: { product: true },
    orderBy: { createdAt: 'asc' },
  });
  const subtotal = items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
  return { items, subtotal: Number(subtotal.toFixed(2)), itemCount: items.reduce((n, i) => n + i.quantity, 0) };
}

export async function getCart(req, res, next) {
  try {
    res.json(await getCartWithTotals(req.user.id));
  } catch (err) {
    next(err);
  }
}

export async function addToCart(req, res, next) {
  try {
    const { productId, quantity = 1 } = req.body;
    if (!productId) return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'productId is required' });

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product || !product.isActive) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Product not found' });
    }
    if (product.stock < quantity) {
      return res.status(409).json({ error: 'OUT_OF_STOCK', message: `Only ${product.stock} left in stock` });
    }

    await prisma.cartItem.upsert({
      where: { userId_productId: { userId: req.user.id, productId } },
      update: { quantity: { increment: quantity } },
      create: { userId: req.user.id, productId, quantity },
    });

    res.status(201).json(await getCartWithTotals(req.user.id));
  } catch (err) {
    next(err);
  }
}

export async function updateCartItem(req, res, next) {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;
    if (!quantity || quantity < 1) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'quantity must be at least 1' });
    }
    const item = await prisma.cartItem.findUnique({ where: { id: itemId } });
    if (!item || item.userId !== req.user.id) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Cart item not found' });
    }
    await prisma.cartItem.update({ where: { id: itemId }, data: { quantity } });
    res.json(await getCartWithTotals(req.user.id));
  } catch (err) {
    next(err);
  }
}

export async function removeCartItem(req, res, next) {
  try {
    const { itemId } = req.params;
    const item = await prisma.cartItem.findUnique({ where: { id: itemId } });
    if (!item || item.userId !== req.user.id) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Cart item not found' });
    }
    await prisma.cartItem.delete({ where: { id: itemId } });
    res.json(await getCartWithTotals(req.user.id));
  } catch (err) {
    next(err);
  }
}

export async function clearCart(req, res, next) {
  try {
    await prisma.cartItem.deleteMany({ where: { userId: req.user.id } });
    res.json(await getCartWithTotals(req.user.id));
  } catch (err) {
    next(err);
  }
}
