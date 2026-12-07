import { Component, computed, effect, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from './navbar/navbar';

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  color: string;
  size: string[];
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
  imports: [RouterOutlet, Navbar],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected count = signal(0);
  readonly cartItems = signal<CartItem[]>(this.loadCart());

  constructor() {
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

  products: Product[] = [
    {
      id: 1,
      name: 'Classic White T-Shirt',
      category: 'T-Shirt',
      price: 15.99,
      color: 'White',
      size: ['S', 'M', 'L', 'XL'],
      image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600',
      description: 'Comfortable cotton everyday T-shirt.',
    },
    {
      id: 2,
      name: 'Black Hoodie',
      category: 'Hoodie',
      price: 39.99,
      color: 'Black',
      size: ['M', 'L', 'XL'],
      image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600',
      description: 'Stylish and warm casual hoodie.',
    },
    {
      id: 3,
      name: 'Blue Denim Jacket',
      category: 'Jacket',
      price: 59.99,
      color: 'Blue',
      size: ['S', 'M', 'L', 'XL'],
      image: 'https://images.unsplash.com/photo-1543076447-215ad9ba6923?w=600',
      description: 'Classic denim jacket for everyday wear.',
    },
    {
      id: 4,
      name: 'Casual Summer Dress',
      category: 'Dress',
      price: 45.99,
      color: 'Beige',
      size: ['S', 'M', 'L'],
      image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600',
      description: 'Elegant and lightweight summer dress.',
    },
    {
      id: 5,
      name: 'Black Jeans',
      category: 'Jeans',
      price: 34.99,
      color: 'Black',
      size: ['28', '30', '32', '34'],
      image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600',
      description: 'Modern slim-fit denim jeans.',
    },
    {
      id: 6,
      name: 'White Sneakers',
      category: 'Shoes',
      price: 69.99,
      color: 'White',
      size: ['38', '39', '40', '41', '42'],
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
      description: 'Comfortable sneakers for daily activities.',
    },
    {
      id: 7,
      name: 'Brown Leather Jacket',
      category: 'Jacket',
      price: 89.99,
      color: 'Brown',
      size: ['M', 'L', 'XL'],
      image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=600',
      description: 'Premium-inspired leather fashion jacket.',
    },
    {
      id: 8,
      name: 'Pink Oversized Shirt',
      category: 'Shirt',
      price: 29.99,
      color: 'Pink',
      size: ['S', 'M', 'L'],
      image: 'https://images.unsplash.com/photo-1603252109303-2751441dd157?w=600',
      description: 'Relaxed oversized shirt with a modern look.',
    },
    {
      id: 9,
      name: 'Gray Sweatshirt',
      category: 'Sweatshirt',
      price: 32.99,
      color: 'Gray',
      size: ['M', 'L', 'XL'],
      image: 'https://images.unsplash.com/photo-1578681994506-b8f463449011?w=600',
      description: 'Soft and comfortable casual sweatshirt.',
    },
    {
      id: 10,
      name: "Women's Fashion Outfit",
      category: 'Fashion',
      price: 54.99,
      color: 'Mixed',
      size: ['S', 'M', 'L'],
      image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600',
      description: 'Trendy outfit for a modern lifestyle.',
    },
  ];
}
