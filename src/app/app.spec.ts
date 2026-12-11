import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { App } from './app';

describe('App', () => {
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    httpTesting.expectOne('https://fakestoreapi.com/products').flush([]);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('adds products to local storage and shows their descriptions and quantities in the cart', async () => {
    const fixture = TestBed.createComponent(App);
    const compiled = fixture.nativeElement as HTMLElement;

    fixture.detectChanges();
    httpTesting.expectOne('https://fakestoreapi.com/products').flush([
      {
        id: 1,
        title: 'Classic White T-Shirt',
        category: "men's clothing",
        price: 15.99,
        image: 'https://example.com/product.jpg',
        description: 'Comfortable cotton everyday T-shirt.',
      },
    ]);
    fixture.detectChanges();
    const addButton = compiled.querySelector<HTMLButtonElement>('.card button');
    expect(addButton).toBeTruthy();

    addButton?.click();
    addButton?.click();
    fixture.detectChanges();

    const savedItems = JSON.parse(localStorage.getItem('cartItems') ?? '[]');
    expect(savedItems[0].description).toBe('Comfortable cotton everyday T-shirt.');
    expect(savedItems[0].quantity).toBe(2);
    expect(compiled.querySelector('.cart-button .badge')?.textContent?.trim()).toBe('2');

    compiled.querySelector<HTMLButtonElement>('.cart-button')?.click();
    fixture.detectChanges();
    expect(compiled.querySelector('.cart-panel')?.textContent).toContain(
      'Comfortable cotton everyday T-shirt.',
    );
  });

  it('filters products by a case-insensitive partial name and shows when no matches are found', () => {
    const fixture = TestBed.createComponent(App);
    const compiled = fixture.nativeElement as HTMLElement;

    fixture.detectChanges();
    httpTesting.expectOne('https://fakestoreapi.com/products').flush([
      {
        id: 1,
        title: 'Classic White T-Shirt',
        category: "men's clothing",
        price: 15.99,
        image: 'https://example.com/shirt.jpg',
        description: 'Comfortable cotton everyday T-shirt.',
      },
      {
        id: 2,
        title: 'Hooded Jacket',
        category: "men's clothing",
        price: 49.99,
        image: 'https://example.com/jacket.jpg',
        description: 'A warm jacket.',
      },
    ]);
    fixture.detectChanges();

    const search = compiled.querySelector<HTMLInputElement>('#product-search');
    expect(compiled.querySelectorAll('.card')).toHaveLength(2);
    if (!search) {
      throw new Error('Product search input was not rendered.');
    }

    search.value = 'HOOD';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(compiled.querySelectorAll('.card')).toHaveLength(1);
    expect(compiled.querySelector('.card-title')?.textContent).toContain('Hooded Jacket');

    search.value = 'not a product';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(compiled.querySelectorAll('.card')).toHaveLength(0);
    expect(compiled.textContent).toContain('No products found for "not a product".');
  });
});
