export type StockStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';

export interface PlantCareSpecs {
  light: string;
  watering: string;
  temperature: string;
  humidity: string;
  soil: string;
  difficulty: 'آسان' | 'متوسط' | 'تخصصی';
  petFriendly: boolean;
  heightCm: string;
}

export interface ProductReview {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
  verifiedPurchase: boolean;
}

export interface Category {
  id: string;
  categoryId?: number;
  slug: string;
  name: string;
  englishName: string;
  description: string;
  image: string;
  productCount: number;
  deletedAt?: string | null;
  deleted?: boolean;
}

export interface Product {
  id: string;
  productId?: number;
  slug: string;
  name: string;
  botanicalName: string;
  shortDescription: string;
  description: string;
  price: number;
  originalPrice?: number;
  categoryId?: number;
  categorySlug: string;
  categoryName: string;
  images: string[];
  rating: number;
  reviewCount: number;
  stock: number;
  stockStatus: StockStatus;
  isBestseller?: boolean;
  isFeatured?: boolean;
  badgeLabel?: string;
  potMaterial?: string;
  careSpecs?: PlantCareSpecs;
  reviews: ProductReview[];
}

export interface BackendProductRequestDto {
  productName: string;
  productPrice: number;
  productCount: number;
  productDescription: string;
  categoryId: number;
}

export interface BackendProductDto {
  productId: number;
  productName: string;
  productPrice: number;
  productCount: number;
  productDescription: string;
  categoryId: number;
  categoryName: string;
  imageUrl: string;
}

export interface BackendProductsPageResponse {
  content: BackendProductDto[];
  pageNo: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  message?: string;
  last: boolean;
}

export interface BackendCategoryDto {
  categoryName: string;
  categoryDescription: string;
  categoryId: number;
  deletedAt: string | null;
  deleted: boolean;
}

export interface BackendCategoriesPageResponse {
  content: BackendCategoryDto[];
  pageNo: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  message?: string;
  last: boolean;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  originalPrice?: number;
  quantity: number;
  maxStock: number;
  potMaterial?: string;
}

export interface Address {
  id: string;
  title: string;
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  postalAddress: string;
  postalCode: string;
  isDefault: boolean;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: 'CUSTOMER' | 'VIP_MEMBER';
  joinedAt: string;
  addresses: Address[];
}

export type OrderStatus = 'PROCESSING' | 'PREPARING' | 'SHIPPED' | 'DELIVERED';

export interface OrderItemSummary {
  productId: string;
  name: string;
  image: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: OrderStatus;
  statusLabel: string;
  items: OrderItemSummary[];
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  total: number;
  shippingAddress: Omit<Address, 'id' | 'isDefault'>;
  deliverySlot: string;
  paymentMethod: 'ONLINE_GATEWAY' | 'CASH_ON_DELIVERY';
  giftNote?: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string[];
  category: string;
  author: string;
  publishedAt: string;
  readTimeMinutes: number;
  coverImage: string;
}

export type SortOption = 'popular' | 'newest' | 'price-asc' | 'price-desc' | 'rating';

export interface ProductFilterParams {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  sortBy?: SortOption;
  page?: number;
  pageNo?: number;
  pageSize?: number;
}

export interface LazyProductsQueryParams extends Omit<ProductFilterParams, 'page'> {
  pageNo: number;
  pageSize?: number;
}

export interface LazyCategoriesQueryParams {
  pageNo: number;
  pageSize?: number;
  includeDeleted?: boolean;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageNo: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
  message?: string;
}

export interface ApiError {
  status: number;
  code: string;
  message: string;
  details?: Record<string, string>;
}
