import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CartItem, Product } from '@/types/flora';

export interface CartState {
  items: CartItem[];
  couponCode: string;
}

const initialState: CartState = {
  items: [],
  couponCode: '',
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    hydrateCart(state, action: PayloadAction<{ items: CartItem[]; couponCode?: string }>) {
      state.items = action.payload.items;
      state.couponCode = action.payload.couponCode || '';
    },
    addToCart(state, action: PayloadAction<{ product: Product; quantity?: number }>) {
      const { product, quantity = 1 } = action.payload;
      if (product.stockStatus === 'OUT_OF_STOCK' || product.stock <= 0) {
        return;
      }

      const existing = state.items.find((item) => item.productId === product.id);
      if (existing) {
        existing.quantity = Math.min(existing.maxStock, existing.quantity + quantity);
      } else {
        state.items.push({
          productId: product.id,
          slug: product.slug,
          name: product.name,
          image: product.images[0] || '/images/monstera.jpg',
          price: product.price,
          originalPrice: product.originalPrice,
          quantity: Math.min(product.stock, Math.max(1, quantity)),
          maxStock: product.stock,
          potMaterial: product.potMaterial,
        });
      }
    },
    updateQuantity(state, action: PayloadAction<{ productId: string; quantity: number }>) {
      const target = state.items.find((item) => item.productId === action.payload.productId);
      if (!target) return;
      if (action.payload.quantity <= 0) {
        state.items = state.items.filter((item) => item.productId !== action.payload.productId);
      } else {
        target.quantity = Math.min(target.maxStock, action.payload.quantity);
      }
    },
    removeFromCart(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.productId !== action.payload);
    },
    applyCoupon(state, action: PayloadAction<string>) {
      state.couponCode = action.payload.trim().toUpperCase();
    },
    clearCoupon(state) {
      state.couponCode = '';
    },
    clearCart(state) {
      state.items = [];
      state.couponCode = '';
    },
  },
});

export const {
  hydrateCart,
  addToCart,
  updateQuantity,
  removeFromCart,
  applyCoupon,
  clearCoupon,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
