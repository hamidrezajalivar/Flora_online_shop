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
