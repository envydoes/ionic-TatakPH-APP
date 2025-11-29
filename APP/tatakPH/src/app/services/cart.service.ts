import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Product } from './product.service';

export interface CartItem {
    product: Product;
    quantity: number;
}

@Injectable({
    providedIn: 'root'
})
export class CartService {
    private cartItems: CartItem[] = [];
    private cartSubject = new BehaviorSubject<CartItem[]>([]);
    public cart$: Observable<CartItem[]> = this.cartSubject.asObservable();

    constructor() {
    }

    addToCart(product: Product, quantity: number = 1): boolean {
        const existingItem = this.cartItems.find(item => item.product.id === product.id);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.cartItems.push({ product, quantity });
        }

        this.cartSubject.next(this.cartItems);
        return true;
    }

    removeFromCart(productId: number) {
        this.cartItems = this.cartItems.filter(item => item.product.id !== productId);
        this.cartSubject.next(this.cartItems);
    }

    updateQuantity(productId: number, quantity: number) {
        const item = this.cartItems.find(item => item.product.id === productId);
        if (item) {
            item.quantity = Math.max(1, quantity);
            this.cartSubject.next(this.cartItems);
        }
    }

    getCartItems(): CartItem[] {
        return this.cartItems;
    }

    getCartCount(): number {
        return this.cartItems.reduce((total, item) => total + item.quantity, 0);
    }

    getCartTotal(): number {
        return this.cartItems.reduce((total, item) => total + (item.product.price * item.quantity), 0);
    }

    clearCart() {
        this.cartItems = [];
        this.cartSubject.next(this.cartItems);
    }
}
