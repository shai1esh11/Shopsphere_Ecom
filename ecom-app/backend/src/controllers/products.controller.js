import { prisma } from '../config/db.js';

export async function listProducts(req, res, next) {
  try {
    const {
      q,
      category,
      minPrice,
      maxPrice,
      sort = 'relevance',
      page = '1',
      pageSize = '24',
    } = req.query;

    const where = { isActive: true };
    if (q) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { brand: { contains: q, mode: 'insensitive' } },
      ];
    }
    if (category) {
      where.category = { slug: category };
    }
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = Number(minPrice);
      if (maxPrice) where.price.lte = Number(maxPrice);
    }

    const orderByMap = {
      relevance: { createdAt: 'desc' },
      price_asc: { price: 'asc' },
      price_desc: { price: 'desc' },
      rating: { rating: 'desc' },
      newest: { createdAt: 'desc' },
    };
    const orderBy = orderByMap[sort] || orderByMap.relevance;

    const take = Math.min(Number(pageSize) || 24, 100);
    const skip = (Math.max(Number(page) || 1, 1) - 1) * take;

    const [items, total] = await Promise.all([
      prisma.product.findMany({ where, orderBy, take, skip, include: { category: true } }),
      prisma.product.count({ where }),
    ]);

    res.json({
      items,
      pagination: { page: Number(page) || 1, pageSize: take, total, totalPages: Math.ceil(total / take) },
    });
  } catch (err) {
    next(err);
  }
}

export async function getProductBySlug(req, res, next) {
  try {
    const product = await prisma.product.findUnique({
      where: { slug: req.params.slug },
      include: {
        category: true,
        reviews: { orderBy: { createdAt: 'desc' }, include: { user: { select: { firstName: true, lastName: true } } } },
      },
    });
    if (!product || !product.isActive) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Product not found' });
    }
    const related = await prisma.product.findMany({
      where: { categoryId: product.categoryId, id: { not: product.id }, isActive: true },
      take: 8,
    });
    res.json({ product, related });
  } catch (err) {
    next(err);
  }
}

export async function listCategories(req, res, next) {
  try {
    const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
}

export async function createReview(req, res, next) {
  try {
    const { slug } = req.params;
    const { rating, title, body } = req.body;
    if (!rating || !title || !body) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'rating, title, body are required' });
    }
    const product = await prisma.product.findUnique({ where: { slug } });
    if (!product) return res.status(404).json({ error: 'NOT_FOUND', message: 'Product not found' });

    const review = await prisma.review.create({
      data: { productId: product.id, userId: req.user.id, rating: Number(rating), title, body },
    });

    const agg = await prisma.review.aggregate({ where: { productId: product.id }, _avg: { rating: true }, _count: true });
    await prisma.product.update({
      where: { id: product.id },
      data: { rating: agg._avg.rating || 0, reviewCount: agg._count },
    });

    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
}
