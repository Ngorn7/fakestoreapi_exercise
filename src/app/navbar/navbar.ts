import { Component, Input, signal } from '@angular/core';

interface CartItem {
  name: string;
  description: string;
  price: number;
  quantity: number;
}

@Component({
  imports: [],
  selector: 'app-navbar',
  styleUrl: './navbar.css',
  templateUrl: './navbar.html',
})
export class Navbar {
  @Input() cartItems: CartItem[] = [];

  protected readonly cartOpen = signal(false);

  protected get cartCount(): number {
    return this.cartItems.reduce((total, item) => total + item.quantity, 0);
  }

  protected toggleCart(): void {
    this.cartOpen.update((open) => !open);
  }
}
