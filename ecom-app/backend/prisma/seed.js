import { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const CATEGORIES = [
  'Electronics',
  'Home & Kitchen',
  'Books',
  'Fashion',
  'Sports & Outdoors',
  'Beauty & Personal Care',
  'Toys & Games',
];

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function main() {
  console.log('Clearing existing data...');
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.review.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.address.deleteMany();
  await prisma.user.deleteMany();

  console.log('Seeding categories...');
  const categories = [];
  for (const name of CATEGORIES) {
    const category = await prisma.category.create({
      data: { name, slug: slugify(name) },
    });
    categories.push(category);
  }

  console.log('Seeding products...');
  const products = [];
  for (let i = 0; i < 120; i++) {
    const category = faker.helpers.arrayElement(categories);
    const title = faker.commerce.productName();
    const price = Number(faker.commerce.price({ min: 5, max: 800 }));
    const hasDiscount = faker.datatype.boolean({ probability: 0.35 });
    const product = await prisma.product.create({
      data: {
        title,
        slug: `${slugify(title)}-${faker.string.alphanumeric(6).toLowerCase()}`,
        description: faker.commerce.productDescription() + ' ' + faker.lorem.paragraphs(2),
        brand: faker.company.name(),
        price,
        originalPrice: hasDiscount ? Number((price * 1.3).toFixed(2)) : null,
        imageUrl: `https://picsum.photos/seed/${faker.string.alphanumeric(8)}/600/600`,
        images: Array.from({ length: 4 }, () =>
          `https://picsum.photos/seed/${faker.string.alphanumeric(8)}/600/600`
        ),
        stock: faker.number.int({ min: 0, max: 250 }),
        rating: Number(faker.number.float({ min: 2.5, max: 5, fractionDigits: 1 })),
        reviewCount: faker.number.int({ min: 0, max: 3200 }),
        categoryId: category.id,
      },
    });
    products.push(product);
  }

  console.log('Seeding users...');
  const passwordHash = await bcrypt.hash('Password123!', 10);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@shopsphere.test',
      passwordHash,
      firstName: 'Ava',
      lastName: 'Admin',
      role: 'ADMIN',
    },
  });

  const customer = await prisma.user.create({
    data: {
      email: 'customer@shopsphere.test',
      passwordHash,
      firstName: 'Chris',
      lastName: 'Customer',
      role: 'CUSTOMER',
      addresses: {
        create: {
          fullName: 'Chris Customer',
          line1: '123 Market Street',
          city: 'Springfield',
          state: 'IL',
          postalCode: '62701',
          country: 'USA',
          isDefault: true,
        },
      },
    },
  });

  console.log('Seeding reviews...');
  for (const product of faker.helpers.arrayElements(products, 40)) {
    await prisma.review.create({
      data: {
        productId: product.id,
        userId: customer.id,
        rating: faker.number.int({ min: 1, max: 5 }),
        title: faker.lorem.sentence({ min: 3, max: 6 }),
        body: faker.lorem.paragraph(),
      },
    });
  }

  console.log('Seed complete:', {
    categories: categories.length,
    products: products.length,
    users: 2,
    admin: admin.email,
    customer: customer.email,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
