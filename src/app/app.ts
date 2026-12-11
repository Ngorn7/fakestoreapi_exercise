import { HttpClient } from '@angular/common/http';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { Navbar } from './navbar/navbar';

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  image: string;
  description: string;
}

interface FakeStoreProduct {
  id: number;
  title: string;
  category: string;
  price: number;
  image: string;
  description: string;
}

interface CartItem {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  quantity: number;
}

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const item = value as Record<string, unknown>;
  return (
    typeof item['id'] === 'number' &&
    typeof item['name'] === 'string' &&
    typeof item['description'] === 'string' &&
    typeof item['price'] === 'number' &&
    typeof item['image'] === 'string' &&
    typeof item['quantity'] === 'number' &&
    Number.isInteger(item['quantity']) &&
    item['quantity'] > 0
  );
}

@Component({
  imports: [Navbar],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly http = inject(HttpClient);
  protected count = signal(0);
  readonly cartItems = signal<CartItem[]>(this.loadCart());
  readonly products = signal<Product[]>([]);
  readonly searchTerm = signal('');
  readonly productsLoading = signal(true);
  readonly productsError = signal<string | null>(null);
  protected readonly filteredProducts = computed(() => {
    const searchTerm = this.searchTerm().trim().toLocaleLowerCase();
    return this.products().filter((product) =>
      product.name.toLocaleLowerCase().includes(searchTerm),
    );
  });

  constructor() {
    this.http.get<FakeStoreProduct[]>('https://fakestoreapi.com/products').subscribe({
      next: (products) => {
        this.products.set(
          products.map(({ id, title, category, price, image, description }) => ({
            id,
            name: title,
            category,
            price,
            image,
            description,
          })),
        );
        this.productsLoading.set(false);
      },
      error: (error: unknown) => {
        console.error('Unable to load products from FakeStore API.', error);
        this.productsError.set('Unable to load products. Please try again later.');
        this.productsLoading.set(false);
      },
    });

    effect(() => {
      console.log(`Count : ${this.count()} | Double Count ${this.doubleCount()}`);
      let storage = { count: this.count(), doubleCount: this.doubleCount() };
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('count', JSON.stringify(storage));
      }
    });
  }
  // computed
  protected doubleCount = computed(() => this.count() * 2);

  protected increment() {
    this.count.update((c) => c + 1);
  }

  protected reset() {
    this.count.set(0);
  }

  protected setSearchTerm(searchTerm: string): void {
    this.searchTerm.set(searchTerm);
  }

  addToCart(product: Product): void {
    const items = this.cartItems();
    const existingItem = items.find((item) => item.id === product.id);
    const updatedItems = existingItem
      ? items.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        )
      : [...items, { ...product, quantity: 1 }];

    this.cartItems.set(updatedItems);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('cartItems', JSON.stringify(updatedItems));
    }
  }

  private loadCart(): CartItem[] {
    if (typeof localStorage === 'undefined') {
      return [];
    }

    const savedItems = localStorage.getItem('cartItems');
    if (!savedItems) {
      return [];
    }

    try {
      const parsedItems: unknown = JSON.parse(savedItems);
      if (!Array.isArray(parsedItems) || !parsedItems.every(isCartItem)) {
        console.error('Saved cart data is invalid; starting with an empty cart.');
        return [];
      }
      return parsedItems;
    } catch (error) {
      console.error('Unable to read saved cart data; starting with an empty cart.', error);
      return [];
    }
  }
}
