import { Component, ViewChild, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, AlertController, ToastController } from '@ionic/angular';
import { OrderService, Order } from '../services/order.service';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.page.html',
  styleUrls: ['./orders.page.scss'],
  standalone: false
})
export class OrdersPage implements OnInit {
  @ViewChild(IonContent, { static: false }) content!: IonContent;

  selectedTab: string = 'pending';
  orders: Order[] = [];

  tabs = [
    { id: 'pending', label: 'Pending Payment' },
    { id: 'processing', label: 'Processing' },
    { id: 'shipped', label: 'Shipped' },
    { id: 'delivered', label: 'Delivered' },
    { id: 'cancelled', label: 'Cancelled' }
  ];

  constructor(
    private router: Router,
    private orderService: OrderService,
    private alertController: AlertController,
    private toastController: ToastController
  ) { }

  ngOnInit() {
    this.loadOrders();
  }

  ionViewWillEnter() {
    this.loadOrders();
  }

  loadOrders() {
    this.orders = this.orderService.getOrders();
  }

  selectTab(tabId: string) {
    this.selectedTab = tabId;
  }

  goBack() {
    this.router.navigate(['/profile']);
  }

  async openMenu() {
    const alert = await this.alertController.create({
      header: 'Order Options',
      buttons: [
        {
          text: 'Refresh Orders',
          handler: () => {
            this.loadOrders();
            this.showToast('Orders refreshed');
          }
        },
        {
          text: 'Cancel',
          role: 'cancel'
        }
      ]
    });

    await alert.present();
  }

  getFilteredOrders(): Order[] {
    return this.orders.filter(order => order.status === this.selectedTab);
  }

  async cancelOrder(order: Order) {
    const alert = await this.alertController.create({
      header: 'Cancel Order',
      message: `Are you sure you want to cancel order ${order.id}?`,
      buttons: [
        {
          text: 'No',
          role: 'cancel'
        },
        {
          text: 'Yes',
          handler: () => {
            this.orderService.cancelOrder(order.id);
            this.loadOrders();
            this.showToast('Order cancelled');
          }
        }
      ]
    });

    await alert.present();
  }

  async showToast(message: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 2000,
      position: 'bottom',
      color: 'success'
    });
    await toast.present();
  }
}