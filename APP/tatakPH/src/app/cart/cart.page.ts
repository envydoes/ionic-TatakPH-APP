// cart.page.ts - Updated to use checkout page
import { Component, OnInit } from '@angular/core';
import { Router, NavigationExtras } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { CartService, CartItem } from '../services/cart.service';
import { NotificationService } from '../services/notification.service';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.page.html',
  styleUrls: ['./cart.page.scss'],
  standalone: false
})
export class CartPage implements OnInit {
  cartItems: CartItem[] = [];

  constructor(
    private router: Router,
    private cartService: CartService,
    private notificationService: NotificationService,
    private alertController: AlertController,
    private toastController: ToastController
  ) { }

  ngOnInit() {
    this.loadCart();
  }

  ionViewWillEnter() {
    this.loadCart();
  }

  loadCart() {
    this.cartItems = this.cartService.getCartItems();
  }

  navigateTo(page: string) {
    this.router.navigate([`/${page}`]);
  }

  goBack() {
    this.router.navigate(['/products']);
  }

  updateQuantity(item: CartItem, delta: number) {
    const newQuantity = item.quantity + delta;
    if (newQuantity >= 1 && item.product.id !== undefined) {
      this.cartService.updateQuantity(item.product.id, newQuantity);
      this.loadCart();
    }
  }

  async removeItem(item: CartItem) {
    if (item.product.id === undefined) {
      this.showToast('Cannot remove item', 'danger');
      return;
    }

    const alert = await this.alertController.create({
      header: 'Remove Item',
      message: `Remove ${item.product.name} from cart?`,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Remove',
          handler: () => {
            if (item.product.id !== undefined) {
              this.cartService.removeFromCart(item.product.id);
              this.loadCart();
              this.showToast('Item removed from cart');
            }
          }
        }
      ]
    });

    await alert.present();
  }

  getTotal(): number {
    return this.cartService.getCartTotal();
  }

  async checkout() {
    if (this.cartItems.length === 0) {
      this.showToast('Your cart is empty', 'danger');
      return;
    }

    // Navigate directly to checkout page
    this.proceedToCheckout();
  }

  private proceedToCheckout() {
    // Convert cart items to checkout format
    const checkoutItems = this.cartItems.map(item => ({
      product: item.product,
      quantity: item.quantity
    }));

    // Navigate to checkout with items
    const navigationExtras: NavigationExtras = {
      state: {
        items: checkoutItems
      }
    };

    this.router.navigate(['/checkout'], navigationExtras);
  }

  async showToast(message: string, color: string = 'success') {
    const toast = await this.toastController.create({
      message: message,
      duration: 2000,
      position: 'bottom',
      color: color
    });
    await toast.present();
  }
}