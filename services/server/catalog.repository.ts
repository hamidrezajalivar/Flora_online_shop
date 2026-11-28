import type {
  BlogPost,
  Category,
  PaginatedResponse,
  Product,
  ProductFilterParams,
  ProductReview,
} from '@/types/flora';
import { filterAndSortProducts } from '@/lib/catalog';
import { MOCK_BLOG_POSTS, MOCK_CATEGORIES, MOCK_PRODUCTS } from '@/lib/mockData';
import { isSpringBootConfigured, springBootFetch } from '@/lib/springBootProxy';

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

export async function getCategories(): Promise<Category[]> {
  if (isSpringBootConfigured()) {
    try {
      return await springBootFetch<Category[]>('/categories', {
        revalidateSeconds: 300,
      });
    } catch {
      // Fall back to seed categories if Spring Boot backend is unreachable during preview
    }
  }
  return MOCK_CATEGORIES;
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const categories = await getCategories();
  return categories.find((c) => c.slug === slug) ?? null;
}

export async function getProducts(
  params: ProductFilterParams = {}
): Promise<PaginatedResponse<Product>> {
  if (isSpringBootConfigured()) {
    try {
      const qs = new URLSearchParams();
      if (params.search) qs.set('search', params.search);
      if (params.category && params.category !== 'all') qs.set('category', params.category);
      if (typeof params.minPrice === 'number') qs.set('minPrice', String(params.minPrice));
      if (typeof params.maxPrice === 'number') qs.set('maxPrice', String(params.maxPrice));
      if (params.inStockOnly) qs.set('inStockOnly', 'true');
      if (params.sortBy) qs.set('sortBy', params.sortBy);
      if (params.page) qs.set('page', String(params.page));
      if (params.pageSize) qs.set('pageSize', String(params.pageSize));
      const query = qs.toString();
      return await springBootFetch<PaginatedResponse<Product>>(
        `/products${query ? `?${query}` : ''}`,
        { revalidateSeconds: 60 }
      );
    } catch {
      // Fall back to isolated mock catalog
    }
  }

  const enriched = MOCK_PRODUCTS.map(mergeDynamicReviews);
  return filterAndSortProducts(enriched, params);
}

export async function getBestsellerProducts(): Promise<Product[]> {
  const result = await getProducts({ sortBy: 'popular', pageSize: 20 });
  return result.items.filter((product) => product.isBestseller);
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
  const result = await getProducts({ pageSize: 100 });
  return result.items.map((p) => p.slug);
}

export async function getProductBySlug(
  slug: string
): Promise<{ product: Product; related: Product[] } | null> {
  if (isSpringBootConfigured()) {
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
