import type {
  BackendCategoriesPageResponse,
  BackendCategoryDto,
  BackendProductDto,
  BackendProductsPageResponse,
  Category,
  PaginatedResponse,
  Product,
  StockStatus,
} from '@/types/flora';
import { DEFAULT_BACKEND_BASE_URL } from './springBootProxy';

const FALLBACK_PRODUCT_IMAGE = '/images/monstera.jpg';

const CATEGORY_FALLBACK_IMAGES = [
  '/images/monstera.jpg',
  '/images/persian-roses.jpg',
  '/images/fiddle-leaf.jpg',
  '/images/olive-bonsai.jpg',
  '/images/promo-gift.jpg',
  '/images/white-orchid.jpg',
];

const CATEGORY_NAME_TO_SLUG: Record<string, string> = {
  'گیاهان آپارتمانی': 'houseplants',
  'دسته گل لوکس': 'bouquets',
  'گلدان و سرامیک': 'pots-ceramics',
  'بونسای و کلکسیونی': 'bonsai',
  'باکس هدیه': 'gift-boxes',
  'ابزار باغبانی': 'care-tools',
};

const SLUG_TO_ENGLISH_NAME: Record<string, string> = {
  houseplants: 'Houseplants',
  bouquets: 'Luxury Bouquets',
  'pots-ceramics': 'Pots & Ceramics',
  bonsai: 'Bonsai & Rare',
  'gift-boxes': 'Gift Boxes',
  'care-tools': 'Care & Tools',
};

const SLUG_TO_CATEGORY_IMAGE: Record<string, string> = {
  houseplants: '/images/monstera.jpg',
  bouquets: '/images/persian-roses.jpg',
  'pots-ceramics': '/images/fiddle-leaf.jpg',
  bonsai: '/images/olive-bonsai.jpg',
  'gift-boxes': '/images/promo-gift.jpg',
  'care-tools': '/images/promo-sanctuary.jpg',
};

/**
 * Validates and normalizes product image URLs coming from the Swagger backend.
 * Blocks unsafe schemes (javascript:, data:, vbscript:) and resolves relative backend paths.
 */
export function sanitizeProductImageUrl(
  rawUrl: string | undefined | null,
  backendBaseUrl: string = DEFAULT_BACKEND_BASE_URL
): string {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return FALLBACK_PRODUCT_IMAGE;

  // Allow safe local public assets directly
  if (trimmed.startsWith('/images/')) {
    return trimmed;
  }

  // Block protocol-relative URLs and dangerous schemes
  if (trimmed.startsWith('//')) {
    return FALLBACK_PRODUCT_IMAGE;
  }

  if (/^[a-zA-Z][a-zA-Z\d+.-]*:/.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.toString();
      }
      return FALLBACK_PRODUCT_IMAGE;
    } catch {
      return FALLBACK_PRODUCT_IMAGE;
    }
  }

  // Resolve relative backend asset paths (e.g. "uploads/plant.jpg" or "/uploads/plant.jpg")
  try {
    const cleanBase = backendBaseUrl.replace(/\/+$/, '');
    const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
    const resolved = new URL(`${cleanBase}${normalizedPath}`);
    if (resolved.protocol === 'http:' || resolved.protocol === 'https:') {
      return resolved.toString();
    }
  } catch {
    // Fall through to safe fallback
  }

  return FALLBACK_PRODUCT_IMAGE;
}

export function resolveCategorySlug(categoryId: number, categoryName: string): string {
  const trimmedName = categoryName.trim();
  if (trimmedName && CATEGORY_NAME_TO_SLUG[trimmedName]) {
    return CATEGORY_NAME_TO_SLUG[trimmedName];
  }
  return `category-${categoryId}`;
}

function resolveStockStatus(productCount: number): StockStatus {
  if (productCount <= 0) return 'OUT_OF_STOCK';
  if (productCount <= 5) return 'LOW_STOCK';
  return 'IN_STOCK';
}

export function isBackendProductDto(payload: unknown): payload is BackendProductDto {
  if (!payload || typeof payload !== 'object') return false;
  const candidate = payload as Partial<BackendProductDto>;
  return (
    typeof candidate.productId === 'number' &&
    typeof candidate.productName === 'string'
  );
}

export function mapBackendProductToProduct(
  dto: BackendProductDto,
  backendBaseUrl: string = DEFAULT_BACKEND_BASE_URL
): Product {
  const productId = Number.isFinite(Number(dto.productId)) ? Number(dto.productId) : 0;
  const categoryId = Number.isFinite(Number(dto.categoryId)) ? Number(dto.categoryId) : 0;
  const stock = Math.max(0, Number.isFinite(Number(dto.productCount)) ? Number(dto.productCount) : 0);
  const price = Math.max(0, Number.isFinite(Number(dto.productPrice)) ? Number(dto.productPrice) : 0);
  const name = (dto.productName || 'محصول فلورا').trim();
  const description = (dto.productDescription || '').trim();
  const shortDescription =
    description.length > 140 ? `${description.slice(0, 137).trim()}...` : description || name;
  const categoryName = (dto.categoryName || 'گیاهان آپارتمانی').trim();
  const imageUrl = sanitizeProductImageUrl(dto.imageUrl, backendBaseUrl);

  return {
    id: String(productId),
    productId,
    slug: `product-${productId}`,
    name,
    botanicalName: categoryName,
    shortDescription,
    description: description || shortDescription,
    price,
    categoryId,
    categorySlug: resolveCategorySlug(categoryId, categoryName),
    categoryName,
    images: [imageUrl],
    rating: 4.8,
    reviewCount: 0,
    stock,
    stockStatus: resolveStockStatus(stock),
    reviews: [],
  };
}

export function isBackendProductsPageResponse(
  payload: unknown
): payload is BackendProductsPageResponse {
  if (!payload || typeof payload !== 'object') return false;
  const candidate = payload as Partial<BackendProductsPageResponse>;
  return (
    Array.isArray(candidate.content) &&
    typeof candidate.pageNo === 'number' &&
    typeof candidate.pageSize === 'number'
  );
}

export function mapBackendProductsPage(
  response: BackendProductsPageResponse,
  backendBaseUrl: string = DEFAULT_BACKEND_BASE_URL
): PaginatedResponse<Product> {
  const items = response.content.map((dto) => mapBackendProductToProduct(dto, backendBaseUrl));
  const safePageNo = Math.max(0, Number.isFinite(response.pageNo) ? Math.floor(response.pageNo) : 0);
  const safePageSize = Math.max(
    1,
    Number.isFinite(response.pageSize) && response.pageSize > 0
      ? Math.floor(response.pageSize)
      : Math.max(1, items.length)
  );
  const totalElements = Math.max(
    items.length,
    Number.isFinite(response.totalElements) ? Math.floor(response.totalElements) : items.length
  );
  const totalPages = Math.max(
    1,
    Number.isFinite(response.totalPages) && response.totalPages > 0
      ? Math.floor(response.totalPages)
      : Math.ceil(totalElements / safePageSize)
  );
  const last =
    typeof response.last === 'boolean' ? response.last : safePageNo + 1 >= totalPages;

  return {
    items,
    total: totalElements,
    page: safePageNo + 1,
    pageNo: safePageNo,
    pageSize: safePageSize,
    totalElements,
    totalPages,
    last,
    message: typeof response.message === 'string' ? response.message : undefined,
  };
}

export function isBackendCategoriesPageResponse(
  payload: unknown
): payload is BackendCategoriesPageResponse {
  if (!payload || typeof payload !== 'object') return false;
  const candidate = payload as Partial<BackendCategoriesPageResponse>;
  return (
    Array.isArray(candidate.content) &&
    typeof candidate.pageNo === 'number' &&
    typeof candidate.pageSize === 'number'
  );
}

export function mapBackendCategoryToCategory(
  dto: BackendCategoryDto,
  index = 0
): Category {
  const categoryId = Number.isFinite(Number(dto.categoryId)) ? Number(dto.categoryId) : index;
  const name = (dto.categoryName || `دسته‌بندی ${categoryId}`).trim();
  const description = (dto.categoryDescription || '').trim();
  const slug = resolveCategorySlug(categoryId, name);
  const fallbackImage =
    SLUG_TO_CATEGORY_IMAGE[slug] ??
    CATEGORY_FALLBACK_IMAGES[Math.abs(categoryId + index) % CATEGORY_FALLBACK_IMAGES.length];

  return {
    id: String(categoryId),
    categoryId,
    slug,
    name,
    englishName: SLUG_TO_ENGLISH_NAME[slug] ?? `Category ${categoryId}`,
    description: description || `کلکسیون تخصصی ${name} در فروشگاه فلورا.`,
    image: fallbackImage,
    productCount: 0,
    deletedAt: dto.deletedAt ?? null,
    deleted: Boolean(dto.deleted),
  };
}

export function mapBackendCategoriesPage(
  response: BackendCategoriesPageResponse,
  options: { includeDeleted?: boolean } = {}
): PaginatedResponse<Category> {
  const { includeDeleted = false } = options;
  const filteredContent = includeDeleted
    ? response.content
    : response.content.filter((item) => !item.deleted);

  const items = filteredContent.map((dto, index) => mapBackendCategoryToCategory(dto, index));
  const safePageNo = Math.max(0, Number.isFinite(response.pageNo) ? Math.floor(response.pageNo) : 0);
  const safePageSize = Math.max(
    1,
    Number.isFinite(response.pageSize) && response.pageSize > 0
      ? Math.floor(response.pageSize)
      : Math.max(1, items.length)
  );
  const rawTotalElements = Number.isFinite(response.totalElements)
    ? Math.floor(response.totalElements)
    : items.length;
  const totalElements = includeDeleted
    ? Math.max(items.length, rawTotalElements)
    : Math.max(items.length, rawTotalElements - (response.content.length - filteredContent.length));
  const totalPages = Math.max(
    1,
    Number.isFinite(response.totalPages) && response.totalPages > 0
      ? Math.floor(response.totalPages)
      : Math.ceil(Math.max(1, totalElements) / safePageSize)
  );
  const last =
    typeof response.last === 'boolean' ? response.last : safePageNo + 1 >= totalPages;

  return {
    items,
    total: totalElements,
    page: safePageNo + 1,
    pageNo: safePageNo,
    pageSize: safePageSize,
    totalElements,
    totalPages,
    last,
    message: typeof response.message === 'string' ? response.message : undefined,
  };
}
