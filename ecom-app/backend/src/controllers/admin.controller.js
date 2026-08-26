import { prisma } from '../config/db.js';

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export async function adminListProducts(req, res, next) {
  try {
    const { page = '1', pageSize = '20' } = req.query;
    const take = Math.min(Number(pageSize) || 20, 100);
    const skip = (Math.max(Number(page) || 1, 1) - 1) * take;
    const [items, total] = await Promise.all([
      prisma.product.findMany({ orderBy: { createdAt: 'desc' }, take, skip, include: { category: true } }),
      prisma.product.count(),
    ]);
    res.json({ items, pagination: { page: Number(page), pageSize: take, total } });
  } catch (err) {
    next(err);
  }
}

export async function adminCreateProduct(req, res, next) {
  try {
    const { title, description, brand, price, originalPrice, imageUrl, images, stock, categoryId } = req.body;
    if (!title || !description || !brand || price === undefined || !imageUrl || !categoryId) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Missing required product fields' });
    }
    const product = await prisma.product.create({
      data: {
        title,
        slug: `${slugify(title)}-${Date.now().toString(36)}`,
        description,
        brand,
        price,
        originalPrice: originalPrice ?? null,
        imageUrl,
        images: images || [imageUrl],
        stock: stock ?? 0,
        categoryId,
      },
    });
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
}

export async function adminUpdateProduct(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'NOT_FOUND', message: 'Product not found' });

    const allowed = ['title', 'description', 'brand', 'price', 'originalPrice', 'imageUrl', 'images', 'stock', 'categoryId', 'isActive'];
    const data = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) data[key] = req.body[key];
    }
    const product = await prisma.product.update({ where: { id }, data });
    res.json({ product });
  } catch (err) {
    next(err);
  }
}

export async function adminDeleteProduct(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'NOT_FOUND', message: 'Product not found' });
    await prisma.product.update({ where: { id }, data: { isActive: false } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function adminListOrders(req, res, next) {
  try {
    const { status, page = '1', pageSize = '20' } = req.query;
    const where = status ? { status } : {};
    const take = Math.min(Number(pageSize) || 20, 100);
    const skip = (Math.max(Number(page) || 1, 1) - 1) * take;
    const [items, total] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take,
        skip,
        include: { items: true, user: { select: { email: true, firstName: true, lastName: true } } },
      }),
      prisma.order.count({ where }),
    ]);
    res.json({ items, pagination: { page: Number(page), pageSize: take, total } });
  } catch (err) {
    next(err);
  }
}

export async function adminUpdateOrderStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const valid = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
    if (!valid.includes(status)) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: `status must be one of ${valid.join(', ')}` });
    }
    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'NOT_FOUND', message: 'Order not found' });
    const order = await prisma.order.update({ where: { id }, data: { status } });
    res.json({ order });
  } catch (err) {
    next(err);
  }
}
