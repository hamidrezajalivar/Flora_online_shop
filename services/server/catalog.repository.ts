import type {
  BackendCategoriesPageResponse,
  BackendProductDto,
  BackendProductRequestDto,
  BackendProductsPageResponse,
  BlogPost,
  Category,
  LazyCategoriesQueryParams,
  PaginatedResponse,
  Product,
  ProductFilterParams,
  ProductReview,
} from '@/types/flora';
import { filterAndSortProducts } from '@/lib/catalog';
import { MOCK_BLOG_POSTS, MOCK_CATEGORIES, MOCK_PRODUCTS } from '@/lib/mockData';
import {
  isBackendCategoriesPageResponse,
  isBackendProductDto,
  isBackendProductsPageResponse,
  mapBackendCategoriesPage,
  mapBackendProductToProduct,
  mapBackendProductsPage,
} from '@/lib/productMapper';
import {
  getProductsApiBaseUrl,
  isSpringBootConfigured,
  springBootFetch,
} from '@/lib/springBootProxy';

/**
 * Isolated Server-Side Data Repository.
 * Pages (RSC) and Route Handlers read catalog, categories, blog posts, and reviews
 * exclusively through this layer so swapping from mock seed data to Java Spring Boot
 * + Oracle REST API requires zero UI or page changes.
 */

const globalForCatalog = globalThis as typeof globalThis & {
  __floraDynamicReviews?: Map<string, ProductReview[]>;
};

const dynamicReviewsBySlug =
  globalForCatalog.__floraDynamicReviews ??
  (globalForCatalog.__floraDynamicReviews = new Map<string, ProductReview[]>());

function mergeDynamicReviews(product: Product): Product {
  const added = dynamicReviewsBySlug.get(product.slug) ?? [];
  if (added.length === 0) return product;
  const reviews = [...added, ...product.reviews];
  const avgRating =
    reviews.reduce((sum, r) => sum + r.rating, 0) / Math.max(1, reviews.length);
  return {
    ...product,
    reviews,
    reviewCount: product.reviewCount + added.length,
    rating: Number(avgRating.toFixed(1)),
  };
}

export async function getCategoriesPage(
  params: Partial<LazyCategoriesQueryParams> = {}
): Promise<PaginatedResponse<Category>> {
  const backendBaseUrl = getProductsApiBaseUrl();
  const pageNo =
    typeof params.pageNo === 'number' && Number.isFinite(params.pageNo)
      ? Math.max(0, Math.floor(params.pageNo))
      : 0;
  const pageSize =
    typeof params.pageSize === 'number' && Number.isFinite(params.pageSize)
      ? Math.min(50, Math.max(1, Math.floor(params.pageSize)))
      : 20;
  const includeDeleted = Boolean(params.includeDeleted);

  try {
    const qs = new URLSearchParams();
    qs.set('pageNo', String(pageNo));
    qs.set('pageSize', String(pageSize));

    const raw = await springBootFetch<BackendCategoriesPageResponse | Category[]>(
      `/categories?${qs.toString()}`,
      {
        baseUrl: backendBaseUrl,
        revalidateSeconds: 300,
        timeoutMs: 2500,
      }
    );

    if (isBackendCategoriesPageResponse(raw)) {
      return mapBackendCategoriesPage(raw, { includeDeleted });
    }

    if (Array.isArray(raw)) {
      const total = raw.length;
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      const safePageNo = Math.min(pageNo, totalPages - 1);
      const start = safePageNo * pageSize;
      const items = raw.slice(start, start + pageSize);
      return {
        items,
        total,
        page: safePageNo + 1,
        pageNo: safePageNo,
        pageSize,
        totalElements: total,
        totalPages,
        last: safePageNo + 1 >= totalPages || total === 0,
        message: 'OK',
      };
    }
  } catch {
    // Fall back to seed categories when backend LAN host is unreachable during preview
  }

  const total = MOCK_CATEGORIES.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePageNo = Math.min(pageNo, totalPages - 1);
  const start = safePageNo * pageSize;
  const items = MOCK_CATEGORIES.slice(start, start + pageSize);

  return {
    items,
    total,
    page: safePageNo + 1,
    pageNo: safePageNo,
    pageSize,
    totalElements: total,
    totalPages,
    last: safePageNo + 1 >= totalPages || total === 0,
    message: 'OK',
  };
}

export async function getCategories(): Promise<Category[]> {
  const result = await getCategoriesPage({ pageNo: 0, pageSize: 50 });
  return result.items;
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const categories = await getCategories();
  return categories.find((c) => c.slug === slug) ?? null;
}

function resolveZeroBasedPageNo(params: ProductFilterParams): number {
  if (typeof params.pageNo === 'number' && Number.isFinite(params.pageNo)) {
    return Math.max(0, Math.floor(params.pageNo));
  }
  if (typeof params.page === 'number' && Number.isFinite(params.page)) {
    return Math.max(0, Math.floor(params.page) - 1);
  }
  return 0;
}

export async function getProducts(
  params: ProductFilterParams = {}
): Promise<PaginatedResponse<Product>> {
  const productsBaseUrl = getProductsApiBaseUrl();
  const pageNo = resolveZeroBasedPageNo(params);
  const pageSize =
    typeof params.pageSize === 'number' && Number.isFinite(params.pageSize)
      ? Math.min(50, Math.max(1, Math.floor(params.pageSize)))
      : 6;

  try {
    const qs = new URLSearchParams();
    qs.set('pageNo', String(pageNo));
    qs.set('pageSize', String(pageSize));
    if (params.search) qs.set('search', params.search);
    if (params.category && params.category !== 'all') qs.set('category', params.category);
    if (typeof params.minPrice === 'number') qs.set('minPrice', String(params.minPrice));
    if (typeof params.maxPrice === 'number') qs.set('maxPrice', String(params.maxPrice));
    if (params.inStockOnly) qs.set('inStockOnly', 'true');
    if (params.sortBy) qs.set('sortBy', params.sortBy);

    const raw = await springBootFetch<BackendProductsPageResponse | PaginatedResponse<Product>>(
      `/products?${qs.toString()}`,
      {
        baseUrl: productsBaseUrl,
        revalidateSeconds: 60,
        timeoutMs: 2500,
      }
    );

    if (isBackendProductsPageResponse(raw)) {
      const mapped = mapBackendProductsPage(raw, productsBaseUrl);
      return {
        ...mapped,
        items: mapped.items.map(mergeDynamicReviews),
      };
    }

    if (raw && Array.isArray(raw.items)) {
      return raw;
    }
  } catch {
    // Fall back to isolated mock catalog when backend LAN host is unreachable
  }

  const enriched = MOCK_PRODUCTS.map(mergeDynamicReviews);
  return filterAndSortProducts(enriched, { ...params, pageNo, pageSize });
}

/**
 * Fetches/resolves product details via Swagger POST /products endpoint:
 * Request: { productName, productPrice, productCount, productDescription, categoryId }
 * Response: { productId, productName, productPrice, productCount, productDescription, categoryId, categoryName, imageUrl }
 */
export async function fetchProductDetailsByPost(
  payload: BackendProductRequestDto,
  bearerToken?: string
): Promise<{ product: Product; raw: BackendProductDto }> {
  const productsBaseUrl = getProductsApiBaseUrl();

  const requestBody: BackendProductRequestDto = {
    productName: payload.productName.trim(),
    productPrice: Math.max(0, Number(payload.productPrice) || 0),
    productCount: Math.max(0, Math.floor(Number(payload.productCount) || 0)),
    productDescription: payload.productDescription.trim(),
    categoryId: Math.max(0, Math.floor(Number(payload.categoryId) || 0)),
  };

  try {
    const raw = await springBootFetch<BackendProductDto>('/products', {
      baseUrl: productsBaseUrl,
      method: 'POST',
      body: JSON.stringify(requestBody),
      bearerToken,
      timeoutMs: 3000,
      bypassCircuitBreaker: true,
    });

    if (isBackendProductDto(raw)) {
      const product = mergeDynamicReviews(mapBackendProductToProduct(raw, productsBaseUrl));
      return { product, raw };
    }
  } catch {
    // Fall back to matching local seed product when backend LAN host is unreachable
  }

  const normalizedName = requestBody.productName.toLowerCase();
  const matchedLocal = MOCK_PRODUCTS.find(
    (item) => item.name.toLowerCase() === normalizedName
  );

  if (matchedLocal) {
    const product = mergeDynamicReviews(matchedLocal);
    const numericId = Number(product.id.replace(/\D/g, '')) || 0;
    const raw: BackendProductDto = {
      productId: product.productId ?? numericId,
      productName: product.name,
      productPrice: product.price,
      productCount: product.stock,
      productDescription: product.description,
      categoryId: product.categoryId ?? requestBody.categoryId,
      categoryName: product.categoryName,
      imageUrl: product.images[0] || '/images/monstera.jpg',
    };
    return { product, raw };
  }

  const matchedCategory =
    MOCK_CATEGORIES.find(
      (cat, idx) =>
        cat.categoryId === requestBody.categoryId ||
        Number(cat.id.replace(/\D/g, '')) === requestBody.categoryId ||
        idx + 1 === requestBody.categoryId
    ) ?? MOCK_CATEGORIES[0];

  const fallbackDto: BackendProductDto = {
    productId: Date.now() % 100000,
    productName: requestBody.productName,
    productPrice: requestBody.productPrice,
    productCount: requestBody.productCount,
    productDescription: requestBody.productDescription,
    categoryId: requestBody.categoryId,
    categoryName: matchedCategory?.name || 'گیاهان آپارتمانی',
    imageUrl: matchedCategory?.image || '/images/monstera.jpg',
  };

  return {
    product: mapBackendProductToProduct(fallbackDto, productsBaseUrl),
    raw: fallbackDto,
  };
}

export async function getBestsellerProducts(): Promise<Product[]> {
  const result = await getProducts({ sortBy: 'popular', pageNo: 0, pageSize: 20 });
  const bestsellers = result.items.filter((product) => product.isBestseller);
  return bestsellers.length > 0 ? bestsellers : result.items.slice(0, 6);
}

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  const uniqueIds = Array.from(new Set(ids.filter(Boolean)));
  if (uniqueIds.length === 0) return [];

  if (isSpringBootConfigured()) {
    try {
      return await springBootFetch<Product[]>(
        `/products/batch?ids=${encodeURIComponent(uniqueIds.join(','))}`,
        { revalidateSeconds: 60 }
      );
    } catch {
      // Fall back to isolated mock catalog
    }
  }

  return MOCK_PRODUCTS.filter((item) => uniqueIds.includes(item.id)).map(mergeDynamicReviews);
}

export async function getAllProductSlugs(): Promise<string[]> {
  const result = await getProducts({ pageNo: 0, pageSize: 50 });
  return result.items.map((p) => p.slug);
}

export async function getProductBySlug(
  slug: string
): Promise<{ product: Product; related: Product[] } | null> {
  const productsBaseUrl = getProductsApiBaseUrl();
  const numericIdMatch = /^product-(\d+)$/.exec(slug) || /^(\d+)$/.exec(slug);

  if (numericIdMatch) {
    const productId = numericIdMatch[1];
    try {
      const dto = await springBootFetch<BackendProductDto | { product: Product; related: Product[] }>(
        `/products/${encodeURIComponent(productId)}`,
        { baseUrl: productsBaseUrl, revalidateSeconds: 120, timeoutMs: 2500 }
      );

      if (dto && typeof dto === 'object' && 'product' in dto && dto.product) {
        return dto;
      }

      if (isBackendProductDto(dto)) {
        const product = mergeDynamicReviews(mapBackendProductToProduct(dto, productsBaseUrl));
        const relatedPage = await getProducts({ pageNo: 0, pageSize: 5 });
        const related = relatedPage.items.filter((item) => item.id !== product.id).slice(0, 4);
        return { product, related };
      }
    } catch {
      // Fall back to looking up in first page and hydrating via POST /products
      try {
        const page = await getProducts({ pageNo: 0, pageSize: 50 });
        const found = page.items.find(
          (item) => item.id === productId || item.slug === slug
        );
        if (found) {
          const detail = await fetchProductDetailsByPost({
            productName: found.name,
            productPrice: found.price,
            productCount: found.stock,
            productDescription: found.description,
            categoryId: found.categoryId ?? 0,
          });
          const related = page.items.filter((item) => item.id !== found.id).slice(0, 4);
          return { product: detail.product, related };
        }
      } catch {
        // Fall through to mock catalog
      }
    }
  } else if (isSpringBootConfigured()) {
    try {
      return await springBootFetch<{ product: Product; related: Product[] }>(
        `/products/${encodeURIComponent(slug)}`,
        { revalidateSeconds: 120 }
      );
    } catch {
      // Fall back to isolated mock catalog
    }
  }

  const rawProduct = MOCK_PRODUCTS.find((item) => item.slug === slug);
  if (!rawProduct) return null;

  const product = mergeDynamicReviews(rawProduct);
  const sameCategory = MOCK_PRODUCTS.filter(
    (item) => item.slug !== product.slug && item.categorySlug === product.categorySlug
  );
  const related = (
    sameCategory.length >= 3
      ? sameCategory.slice(0, 4)
      : MOCK_PRODUCTS.filter((item) => item.slug !== product.slug).slice(0, 4)
  ).map(mergeDynamicReviews);

  return { product, related };
}

export async function addProductReview(
  slug: string,
  input: { authorName: string; rating: number; comment: string }
): Promise<ProductReview | null> {
  if (isSpringBootConfigured()) {
    try {
      return await springBootFetch<ProductReview>(
        `/products/${encodeURIComponent(slug)}/reviews`,
        {
          method: 'POST',
          body: JSON.stringify(input),
        }
      );
    } catch {
      // Fall back to local persistence
    }
  }

  const exists = MOCK_PRODUCTS.some((p) => p.slug === slug);
  if (!exists) return null;

  const review: ProductReview = {
    id: `rev-${Date.now()}`,
    authorName: input.authorName.trim(),
    rating: Math.min(5, Math.max(1, Math.round(input.rating))),
    comment: input.comment.trim(),
    createdAt: new Date().toISOString(),
    verifiedPurchase: true,
  };

  const existing = dynamicReviewsBySlug.get(slug) ?? [];
  dynamicReviewsBySlug.set(slug, [review, ...existing]);
  return review;
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  if (isSpringBootConfigured()) {
    try {
      return await springBootFetch<BlogPost[]>('/blog', { revalidateSeconds: 300 });
    } catch {
      // Fall back to isolated mock blog posts
    }
  }
  return MOCK_BLOG_POSTS;
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const posts = await getBlogPosts();
  return posts.find((post) => post.slug === slug) ?? null;
}
