// checkout.page.ts
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController, LoadingController } from '@ionic/angular';
import { NotificationService } from '../services/notification.service';
import { DatabaseService } from '../services/database.service';
import { Product } from '../services/product.service';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.page.html',
  styleUrls: ['./checkout.page.scss'],
  standalone: false
})
export class CheckoutPage implements OnInit {
  public orderItems: any[] = [];
  public shippingAddress: string = '';
  public selectedPayment: string = 'COD';
  public orderNotes: string = '';
  public shippingFee: number = 50;
  
  // Buyer information
  public buyerName: string = '';
  public buyerPhone: string = '';
  public buyerEmail: string = '';
  public street: string = '';
  public barangay: string = '';
  public city: string = '';
  public province: string = '';
  public zipcode: string = '';

  constructor(
    private router: Router,
    private alertController: AlertController,
    private toastController: ToastController,
    private loadingController: LoadingController,
    private notificationService: NotificationService,
    private databaseService: DatabaseService
  ) {
    // Get order items from navigation state
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras?.state) {
      const state = navigation.extras.state as any;
      this.orderItems = state['items'] || [];
      this.shippingAddress = state['address'] || '';
    }
  }

  ngOnInit() {
    // If no items, redirect back
    if (this.orderItems.length === 0) {
      this.showToast('No items to checkout', 'warning');
      this.router.navigate(['/cart']);
    }
  }

  goBack() {
    this.router.navigate(['/cart']);
  }

  getSubtotal(): number {
    return this.orderItems.reduce((sum, item) => {
      return sum + (item.product.price * item.quantity);
    }, 0);
  }

  getTotal(): number {
    return this.getSubtotal() + this.shippingFee;
  }

  canPlaceOrder(): boolean {
    return this.buyerName.trim().length > 0 &&
           this.buyerPhone.trim().length > 0 &&
           this.street.trim().length > 0 &&
           this.barangay.trim().length > 0 &&
           this.city.trim().length > 0 &&
           this.province.trim().length > 0 &&
           this.zipcode.trim().length > 0 &&
           this.selectedPayment.length > 0 &&
           this.orderItems.length > 0;
  }

  async editAddress() {
    // No longer needed - user fills form directly in the page
  }

  extractAddressPart(index: number): string {
    // No longer needed
    return '';
  }

  async placeOrder() {
    const confirmAlert = await this.alertController.create({
      header: 'Confirm Order',
      message: `Place order for ₱${this.getTotal().toFixed(2)}?`,
      cssClass: 'confirm-alert',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Confirm',
          handler: async () => {
            await this.processOrder();
          }
        }
      ]
    });

    await confirmAlert.present();
  }

  async processOrder() {
    const loading = await this.loadingController.create({
      message: 'Processing your order...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      // Generate order ID
      const orderId = this.generateOrderId();
      const totalAmount = this.getTotal();
      const productNames = this.orderItems.map((item: any) => item.product.name).join(', ');

      // Step 1: Order Placed Notification
      this.notificationService.createOrderPlacedNotification(
        productNames,
        orderId,
        totalAmount
      );

      // Simulate processing delay
      await this.delay(1500);

      // Step 2: Order Confirmed (after 2 seconds)
      setTimeout(() => {
        this.notificationService.createOrderConfirmedNotification(
          productNames,
          orderId
        );
      }, 2000);

      // Step 3: Payment Processing
      if (this.selectedPayment !== 'COD') {
        setTimeout(() => {
          this.notificationService.createPaymentSuccessNotification(
            orderId,
            totalAmount
          );
        }, 3500);
      }

      // Step 4: Order Shipped (after 5 seconds)
      setTimeout(() => {
        this.notificationService.createOrderShippedNotification(
          productNames,
          orderId
        );
      }, 5000);

      // Update stock for each product
      for (const item of this.orderItems) {
        if (item.product.id) {
          const currentProduct = await this.databaseService.getProductById(item.product.id);
          if (currentProduct) {
            const newStock = currentProduct.stock - item.quantity;
            const newSold = (currentProduct.sold || 0) + item.quantity;
            
            await this.databaseService.updateProduct(item.product.id, {
              ...currentProduct,
              stock: Math.max(0, newStock),
              sold: newSold
            });
          }
        }
      }

      // Clear cart
      await this.databaseService.clearCart();

      await loading.dismiss();

      // Show success message
      await this.showSuccessAlert(orderId);

      // Navigate to home/orders
      this.router.navigate(['/home'], { replaceUrl: true });

    } catch (error) {
      await loading.dismiss();
      console.error('Error processing order:', error);
      this.showToast('Failed to process order. Please try again.', 'danger');
    }
  }

  async showSuccessAlert(orderId: string) {
    const toast = await this.toastController.create({
      message: `🎉 Order #${orderId} placed successfully!`,
      duration: 3000,
      position: 'top',
      color: 'success',
      cssClass: 'success-toast'
    });
    await toast.present();
  }

  generateOrderId(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    return `ORD${timestamp}${random}`;
  }

  delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async showToast(message: string, color: string = 'primary') {
    const toast = await this.toastController.create({
      message: message,
      duration: 2500,
      position: 'bottom',
      color: color
    });
    await toast.present();
  }
}