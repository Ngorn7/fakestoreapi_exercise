import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('adds products to local storage and shows their descriptions and quantities in the cart', async () => {
    const fixture = TestBed.createComponent(App);
    const compiled = fixture.nativeElement as HTMLElement;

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
});
