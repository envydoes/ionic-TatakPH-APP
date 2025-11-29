// cart.page.ts - Fixed with DatabaseService integration
import { Component, OnInit } from '@angular/core';
import { Router, NavigationExtras } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { DatabaseService } from '../services/database.service';
import { NotificationService } from '../services/notification.service';

interface CartItem {
  cart_id: number;
  quantity: number;
  product: {
    id: number;
    name: string;
    price: number;
    image: string;
    description: string;
    stock: number;
    category: string;
    rating: number;
  };
}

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
    private databaseService: DatabaseService,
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

  async loadCart() {
    try {
      const items = await this.databaseService.getCartItems();
      this.cartItems = items.map(item => ({
        cart_id: item.cart_id,
        quantity: item.quantity,
        product: {
          id: item.id,
          name: item.name,
          price: item.price,
          image: item.image,
          description: item.description,
          stock: item.stock,
          category: item.category,
          rating: item.rating
        }
      }));
    } catch (error) {
      console.error('Error loading cart:', error);
      this.showToast('Error loading cart', 'danger');
    }
  }

  navigateTo(page: string) {
    this.router.navigate([`/${page}`]);
  }

  goBack() {
    this.router.navigate(['/products']);
  }

  async updateQuantity(item: CartItem, delta: number) {
    const newQuantity = item.quantity + delta;
    
    if (newQuantity < 1) {
      this.removeItem(item);
      return;
    }

    if (newQuantity > item.product.stock) {
      this.showToast(`Only ${item.product.stock} items available in stock`, 'warning');
      return;
    }

    try {
      const success = await this.databaseService.updateCartQuantity(item.cart_id, newQuantity);
      if (success) {
        await this.loadCart();
      }
    } catch (error) {
      console.error('Error updating quantity:', error);
      this.showToast('Error updating quantity', 'danger');
    }
  }

  async removeItem(item: CartItem) {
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
          handler: async () => {
            try {
              const success = await this.databaseService.removeFromCart(item.cart_id);
              if (success) {
                await this.loadCart();
                this.showToast('Item removed from cart');
              }
            } catch (error) {
              console.error('Error removing item:', error);
              this.showToast('Error removing item', 'danger');
            }
          }
        }
      ]
    });

    await alert.present();
  }

  getTotal(): number {
    return this.cartItems.reduce((total, item) => {
      return total + (item.product.price * item.quantity);
    }, 0);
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

  async clearCart() {
    const alert = await this.alertController.create({
      header: 'Clear Cart',
      message: 'Remove all items from cart?',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Clear',
          handler: async () => {
            try {
              await this.databaseService.clearCart();
              await this.loadCart();
              this.showToast('Cart cleared');
            } catch (error) {
              console.error('Error clearing cart:', error);
              this.showToast('Error clearing cart', 'danger');
            }
          }
        }
      ]
    });

    await alert.present();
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