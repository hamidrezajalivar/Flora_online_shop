import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDiscountPercent,
  formatToman,
  toPersianDigits,
} from '../formatters';
import {
  calculateCartTotals,
  filterAndSortProducts,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_COST,
} from '../catalog';
import { DEMO_USER, MOCK_PRODUCTS } from '../mockData';
import {
  addAddressForUser,
  createSessionToken,
  getAddressesForUser,
  hashPassword,
  removeAddressForUser,
  verifyPassword,
  verifySessionToken,
} from '../authCookie';
import {
  isBackendProductDto,
  mapBackendCategoriesPage,
  mapBackendProductToProduct,
  mapBackendProductsPage,
  sanitizeProductImageUrl,
} from '../productMapper';

test('toPersianDigits and formatToman format numbers cleanly in Persian', () => {
  assert.equal(toPersianDigits('1405'), '۱۴۰۵');
  assert.equal(formatToman(3450000), '۳,۴۵۰,۰۰۰ تومان');
});

test('calculateDiscountPercent computes accurate percentage', () => {
  assert.equal(calculateDiscountPercent(3000000, 4000000), 25);
  assert.equal(calculateDiscountPercent(2000000, 2000000), 0);
  assert.equal(calculateDiscountPercent(2000000), 0);
});

test('filterAndSortProducts filters by category, price, search, and paginates', () => {
  const houseplants = filterAndSortProducts(MOCK_PRODUCTS, {
    category: 'houseplants',
    pageSize: 2,
    page: 1,
  });
  assert.ok(houseplants.total >= 3);
  assert.equal(houseplants.items.length, 2);
  assert.ok(houseplants.items.every((p) => p.categorySlug === 'houseplants'));

  const searchResult = filterAndSortProducts(MOCK_PRODUCTS, {
    search: 'ارکیده',
  });
  assert.ok(searchResult.total >= 1);
  assert.ok(searchResult.items.some((p) => p.slug.includes('orchid')));

  const sortedAsc = filterAndSortProducts(MOCK_PRODUCTS, {
    sortBy: 'price-asc',
    pageSize: 20,
  });
  for (let i = 1; i < sortedAsc.items.length; i += 1) {
    assert.ok(sortedAsc.items[i].price >= sortedAsc.items[i - 1].price);
  }
});

test('calculateCartTotals computes shipping threshold and coupon discounts correctly', () => {
  const lowCart = calculateCartTotals([
    {
      productId: 'p1',
      slug: 'p1',
      name: 'گیاه تست',
      image: '/images/monstera.jpg',
      price: 1000000,
      originalPrice: 1200000,
      quantity: 1,
      maxStock: 5,
    },
  ]);
  assert.equal(lowCart.subtotal, 1000000);
  assert.equal(lowCart.productSavings, 200000);
  assert.equal(lowCart.shippingCost, STANDARD_SHIPPING_COST);
  assert.equal(lowCart.remainingForFreeShipping, FREE_SHIPPING_THRESHOLD - 1000000);
  assert.equal(lowCart.total, 1000000 + STANDARD_SHIPPING_COST);

  const highCartWithCoupon = calculateCartTotals(
    [
      {
        productId: 'p2',
        slug: 'p2',
        name: 'فیکوس',
        image: '/images/fiddle-leaf.jpg',
        price: 4000000,
        quantity: 1,
        maxStock: 5,
      },
    ],
    'FLORA10'
  );
  assert.equal(highCartWithCoupon.couponCode, 'FLORA10');
  assert.equal(highCartWithCoupon.couponDiscount, 400000);
  assert.equal(highCartWithCoupon.shippingCost, 0);
  assert.equal(highCartWithCoupon.total, 3600000);
});

test('HttpOnly cookie token creation and verification supports backendToken and prevents tampering', () => {
  const token = createSessionToken(DEMO_USER, 'spring-jwt-sample-token');
  const verified = verifySessionToken(token);
  assert.ok(verified);
  assert.equal(verified?.email, DEMO_USER.email);
  assert.equal(verified?.userId, DEMO_USER.id);
  assert.equal(verified?.backendToken, 'spring-jwt-sample-token');

  const tampered = `${token}tampered`;
  assert.equal(verifySessionToken(tampered), null);
});

test('scrypt password hashing and verification reject invalid passwords', () => {
  const hashed = hashPassword('FloraSecret99!');
  assert.ok(hashed.includes(':'));
  assert.equal(verifyPassword('FloraSecret99!', hashed), true);
  assert.equal(verifyPassword('WrongPassword', hashed), false);
  assert.equal(verifyPassword('FloraSecret99!', 'malformed'), false);
});

test('server-side user address helpers add and remove addresses persistently', () => {
  const initialCount = getAddressesForUser(DEMO_USER.id).length;
  const created = addAddressForUser(DEMO_USER.id, {
    title: 'استودیو گلخانه',
    recipientName: DEMO_USER.fullName,
    phone: DEMO_USER.phone,
    province: 'تهران',
    city: 'تهران',
    postalAddress: 'خیابان فرشته، پلاک ۱۲',
    postalCode: '1965812345',
  });
  assert.ok(created);
  assert.equal(getAddressesForUser(DEMO_USER.id).length, initialCount + 1);

  const removed = removeAddressForUser(DEMO_USER.id, created.id);
  assert.equal(removed, true);
  assert.equal(getAddressesForUser(DEMO_USER.id).length, initialCount);
});

test('Swagger GET /products DTO mapper transforms fields and sanitizes imageUrl safely', () => {
  const mappedPage = mapBackendProductsPage(
    {
      content: [
        {
          productId: 42,
          productName: 'فیکوس لیراتا خاص',
          productPrice: 2850000,
          productCount: 4,
          productDescription: 'گیاه آپارتمانی با برگ‌های پهن و مقاوم',
          categoryId: 3,
          categoryName: 'گیاهان آپارتمانی',
          imageUrl: '/uploads/ficus-42.jpg',
        },
        {
          productId: 43,
          productName: 'گیاه ناموجود',
          productPrice: 1200000,
          productCount: 0,
          productDescription: 'توضیح محصول',
          categoryId: 9,
          categoryName: 'کلکسیونی',
          imageUrl: 'javascript:alert(1)',
        },
      ],
      pageNo: 0,
      pageSize: 2,
      totalElements: 5,
      totalPages: 3,
      message: 'Products retrieved successfully',
      last: false,
    },
    'http://192.168.10.40:4000'
  );

  assert.equal(mappedPage.pageNo, 0);
  assert.equal(mappedPage.page, 1);
  assert.equal(mappedPage.pageSize, 2);
  assert.equal(mappedPage.totalElements, 5);
  assert.equal(mappedPage.totalPages, 3);
  assert.equal(mappedPage.last, false);
  assert.equal(mappedPage.message, 'Products retrieved successfully');
  assert.equal(mappedPage.items.length, 2);

  const first = mappedPage.items[0];
  assert.equal(first.id, '42');
  assert.equal(first.productId, 42);
  assert.equal(first.slug, 'product-42');
  assert.equal(first.stockStatus, 'LOW_STOCK');
  assert.equal(first.categorySlug, 'houseplants');
  assert.equal(first.images[0], 'http://192.168.10.40:4000/uploads/ficus-42.jpg');

  const second = mappedPage.items[1];
  assert.equal(second.stockStatus, 'OUT_OF_STOCK');
  assert.equal(second.images[0], '/images/monstera.jpg');

  const direct = mapBackendProductToProduct({
    productId: 7,
    productName: 'ارکیده سفید',
    productPrice: 1900000,
    productCount: 12,
    productDescription: 'ارکیده دو شاخه',
    categoryId: 2,
    categoryName: 'دسته گل لوکس',
    imageUrl: 'https://cdn.example.com/orchid.jpg',
  });
  assert.equal(direct.stockStatus, 'IN_STOCK');
  assert.equal(direct.images[0], 'https://cdn.example.com/orchid.jpg');
  assert.equal(sanitizeProductImageUrl('data:text/html,<script>'), '/images/monstera.jpg');
});

test('filterAndSortProducts returns 0-based pageNo and last flag for lazy loading', () => {
  const firstPage = filterAndSortProducts(MOCK_PRODUCTS, { pageNo: 0, pageSize: 4 });
  assert.equal(firstPage.pageNo, 0);
  assert.equal(firstPage.page, 1);
  assert.equal(firstPage.last, false);

  const lastPage = filterAndSortProducts(MOCK_PRODUCTS, {
    pageNo: firstPage.totalPages - 1,
    pageSize: 4,
  });
  assert.equal(lastPage.pageNo, firstPage.totalPages - 1);
  assert.equal(lastPage.last, true);
});

test('Swagger GET /categories mapper transforms paginated DTOs and filters soft-deleted records', () => {
  const swaggerCategoriesResponse = {
    content: [
      {
        categoryName: 'گیاهان آپارتمانی',
        categoryDescription: 'مجموعه گیاهان مقاوم برای فضای داخلی',
        categoryId: 10,
        deletedAt: null,
        deleted: false,
      },
      {
        categoryName: 'دسته حذف‌شده',
        categoryDescription: 'این دسته نباید نمایش داده شود',
        categoryId: 11,
        deletedAt: '2026-11-28T13:36:05.056Z',
        deleted: true,
      },
    ],
    pageNo: 0,
    pageSize: 10,
    totalElements: 2,
    totalPages: 1,
    message: 'Categories loaded',
    last: true,
  };

  const activeOnly = mapBackendCategoriesPage(swaggerCategoriesResponse);
  assert.equal(activeOnly.items.length, 1);
  assert.equal(activeOnly.items[0].id, '10');
  assert.equal(activeOnly.items[0].categoryId, 10);
  assert.equal(activeOnly.items[0].slug, 'houseplants');
  assert.equal(activeOnly.pageNo, 0);
  assert.equal(activeOnly.last, true);
  assert.equal(activeOnly.message, 'Categories loaded');

  const withDeleted = mapBackendCategoriesPage(swaggerCategoriesResponse, {
    includeDeleted: true,
  });
  assert.equal(withDeleted.items.length, 2);
  assert.equal(withDeleted.items[1].deleted, true);

  assert.equal(
    isBackendProductDto({
      productId: 5,
      productName: 'بونسای زیتون',
      productPrice: 4500000,
      productCount: 3,
      productDescription: 'بونسای کلکسیونی',
      categoryId: 10,
      categoryName: 'گیاهان آپارتمانی',
      imageUrl: '/images/olive-bonsai.jpg',
    }),
    true
  );
  assert.equal(isBackendProductDto({ invalid: true }), false);
});
