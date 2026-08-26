import { prisma } from '../config/db.js';

const TAX_RATE = 0.08;
const FLAT_SHIPPING = 5.99;
const FREE_SHIPPING_THRESHOLD = 50;

function generateOrderNumber() {
  const date = new Date();
  const stamp = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `SS-${stamp}-${rand}`;
}

export async function createOrder(req, res, next) {
  try {
    const { addressId, paymentLast4 } = req.body;
    if (!addressId) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'addressId is required' });
    }
    const address = await prisma.address.findUnique({ where: { id: addressId } });
    if (!address || address.userId !== req.user.id) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Address not found' });
    }

    const cartItems = await prisma.cartItem.findMany({ where: { userId: req.user.id }, include: { product: true } });
    if (cartItems.length === 0) {
      return res.status(400).json({ error: 'EMPTY_CART', message: 'Cannot place an order with an empty cart' });
    }

    for (const item of cartItems) {
      if (item.product.stock < item.quantity) {
        return res.status(409).json({
          error: 'OUT_OF_STOCK',
          message: `${item.product.title} only has ${item.product.stock} left in stock`,
        });
      }
    }

    const subtotal = cartItems.reduce((sum, i) => sum + Number(i.product.price) * i.quantity, 0);
    const tax = Number((subtotal * TAX_RATE).toFixed(2));
    const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING;
    const total = Number((subtotal + tax + shipping).toFixed(2));

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          userId: req.user.id,
          addressId,
          subtotal: Number(subtotal.toFixed(2)),
          tax,
          shipping,
          total,
          paymentLast4: paymentLast4 || null,
          status: 'PAID',
          items: {
            create: cartItems.map((item) => ({
              productId: item.productId,
              titleSnapshot: item.product.title,
              priceSnapshot: item.product.price,
              quantity: item.quantity,
            })),
          },
        },
        include: { items: true, address: true },
      });

      for (const item of cartItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      await tx.cartItem.deleteMany({ where: { userId: req.user.id } });

      return created;
    });

    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
}

export async function listOrders(req, res, next) {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      include: { items: true },
    });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

export async function getOrder(req, res, next) {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: { items: true, address: true },
    });
    if (!order || (order.userId !== req.user.id && req.user.role !== 'ADMIN')) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Order not found' });
    }
    res.json({ order });
  } catch (err) {
    next(err);
  }
}
