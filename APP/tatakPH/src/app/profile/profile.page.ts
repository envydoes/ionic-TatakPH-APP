import { Component, OnInit } from '@angular/core';
import { NavController, AlertController, ToastController, ActionSheetController } from '@ionic/angular';
import { Router } from '@angular/router';
import { OrderService } from '../services/order.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: false
})
export class ProfilePage implements OnInit {
  userProfile = {
    image: 'assets/images/profile.jpg',
    name: 'Juan Dela Cruz',
    email: 'juan@artea.ph',
    phone: '+63 912 345 6789',
    orders: 0,
    reviews: 0
  };

  constructor(
    private navCtrl: NavController,
    private router: Router,
    private alertController: AlertController,
    private toastController: ToastController,
    private actionSheetController: ActionSheetController,
    private orderService: OrderService
  ) { }

  ngOnInit() {
    this.loadUserStats();
  }

  ionViewWillEnter() {
    this.loadUserStats();
  }

  loadUserStats() {
    const orders = this.orderService.getOrders();
    this.userProfile.orders = orders.length;

    // Count reviews from delivered orders
    this.userProfile.reviews = orders.filter(order => order.status === 'delivered').length;
  }

  navigateTo(path: string) {
    this.router.navigate([`/${path}`]);
  }

  async handleMenuClick(action: string) {
    switch (action) {
      case 'personal-info':
        await this.editProfile();
        break;
      case 'addresses':
        await this.manageAddresses();
        break;
      case 'payment-methods':
        await this.managePaymentMethods();
        break;
      case 'change-password':
        await this.changePassword();
        break;
      case 'order-history':
        this.router.navigate(['/orders']);
        break;
      case 'track-order':
        await this.trackOrder();
        break;
      case 'returns':
        await this.manageReturns();
        break;
      case 'help-center':
        await this.showHelpCenter();
        break;
      case 'contact-us':
        await this.contactUs();
        break;
      case 'about':
        await this.showAbout();
        break;
      case 'terms':
        await this.showTerms();
        break;
      case 'privacy':
        await this.showPrivacy();
        break;
    }
  }

  async editProfile() {
    const alert = await this.alertController.create({
      header: 'Edit Profile',
      inputs: [
        {
          name: 'name',
          type: 'text',
          placeholder: 'Full Name',
          value: this.userProfile.name
        },
        {
          name: 'email',
          type: 'email',
          placeholder: 'Email',
          value: this.userProfile.email
        },
        {
          name: 'phone',
          type: 'tel',
          placeholder: 'Phone Number',
          value: this.userProfile.phone
        }
      ],
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Save',
          handler: (data) => {
            // Validate name
            if (!data.name || data.name.trim() === '') {
              this.showToast('Please enter your name', 'danger');
              return false;
            }

            if (!data.email || data.email.trim() === '') {
              this.showToast('Please enter your email', 'danger');
              return false;
            }

            if (!this.isValidEmail(data.email)) {
              this.showToast('Please enter a valid email address', 'danger');
              return false;
            }

            if (!data.phone || data.phone.trim() === '') {
              this.showToast('Please enter your phone number', 'danger');
              return false;
            }

            // Validate phone - only numbers and + sign
            if (!/^[\d\s+\-()]+$/.test(data.phone)) {
              this.showToast('Phone number should only contain numbers', 'danger');
              return false;
            }

            if (!this.isValidPhone(data.phone)) {
              this.showToast('Please enter a valid phone number', 'danger');
              return false;
            }

            this.userProfile.name = data.name;
            this.userProfile.email = data.email;
            this.userProfile.phone = data.phone;
            this.showToast('Profile updated successfully');
            return true;
          }
        }
      ]
    });

    await alert.present();
  }

  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  isValidPhone(phone: string): boolean {
    const phoneRegex = /^(\+63|0)[0-9]{10}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
  }

  async changeProfilePicture() {
    const actionSheet = await this.actionSheetController.create({
      header: 'Change Profile Picture',
      cssClass: 'payment-method-sheet',
      buttons: [
        {
          text: 'Choose from Files',
          icon: 'folder-open',
          handler: () => {
            this.showToast('File picker feature coming soon');
          }
        },
        {
          text: 'Cancel',
          icon: 'close',
          role: 'cancel'
        }
      ]
    });

    await actionSheet.present();
  }

  async logout() {
    const alert = await this.alertController.create({
      header: 'Logout',
      message: 'Are you sure you want to logout?',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Logout',
          handler: () => {
            this.showToast('Logged out successfully');
            this.router.navigate(['/signin']);
          }
        }
      ]
    });

    await alert.present();
  }

  async manageAddresses() {
    const alert = await this.alertController.create({
      header: 'Shipping Addresses',
      message: 'Add a new delivery address',
      inputs: [
        {
          name: 'street',
          type: 'text',
          placeholder: 'Street Address'
        },
        {
          name: 'barangay',
          type: 'text',
          placeholder: 'Barangay'
        },
        {
          name: 'city',
          type: 'text',
          placeholder: 'City'
        },
        {
          name: 'province',
          type: 'text',
          placeholder: 'Province'
        },
        {
          name: 'zipCode',
          type: 'number',
          placeholder: 'Zip Code'
        }
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Save',
          handler: (data: any) => {
            // Validations
            if (!data.street || data.street.trim() === '') {
              this.showToast('Please enter street address', 'danger');
              return false;
            }

            if (!data.barangay || data.barangay.trim() === '') {
              this.showToast('Please enter barangay', 'danger');
              return false;
            }

            if (!data.city || data.city.trim() === '') {
              this.showToast('Please enter city', 'danger');
              return false;
            }

            // Validate city - only letters and spaces
            if (!/^[a-zA-Z\s]+$/.test(data.city)) {
              this.showToast('City should only contain letters', 'danger');
              return false;
            }

            if (!data.province || data.province.trim() === '') {
              this.showToast('Please enter province', 'danger');
              return false;
            }

            // Validate province - only letters and spaces
            if (!/^[a-zA-Z\s]+$/.test(data.province)) {
              this.showToast('Province should only contain letters', 'danger');
              return false;
            }

            if (!data.zipCode || data.zipCode.toString().trim() === '') {
              this.showToast('Please enter zip code', 'danger');
              return false;
            }

            // Validate zip code - only numbers
            if (!/^\d+$/.test(data.zipCode.toString())) {
              this.showToast('Zip code should only contain numbers', 'danger');
              return false;
            }

            if (data.zipCode.toString().length !== 4) {
              this.showToast('Zip code must be 4 digits', 'danger');
              return false;
            }

            this.showToast('Address saved successfully');
            return true;
          }
        }
      ]
    });
    await alert.present();
  }

  async managePaymentMethods() {
    const actionSheet = await this.actionSheetController.create({
      header: 'Payment Methods',
      cssClass: 'payment-method-sheet',
      buttons: [
        {
          text: 'GCash',
          icon: 'wallet',
          handler: () => this.showToast('GCash selected')
        },
        {
          text: 'PayMaya',
          icon: 'card',
          handler: () => this.showToast('PayMaya selected')
        },
        {
          text: 'Cash on Delivery (COD)',
          icon: 'cash',
          handler: () => this.showToast('COD selected')
        },
        {
          text: 'Bank Transfer',
          icon: 'business',
          handler: () => this.showToast('Bank Transfer selected')
        },
        { text: 'Cancel', icon: 'close', role: 'cancel' }
      ]
    });
    await actionSheet.present();
  }

  goBack() {
    this.router.navigate(['/home']);
  }

  async changePassword() {
    const alert = await this.alertController.create({
      header: 'Change Password',
      inputs: [
        { name: 'current', type: 'password', placeholder: 'Current Password' },
        { name: 'new', type: 'password', placeholder: 'New Password (min 6 characters)' },
        { name: 'confirm', type: 'password', placeholder: 'Confirm New Password' }
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Change',
          handler: (data: any) => {
            // Validations
            if (!data.current || data.current.trim() === '') {
              this.showToast('Please enter your current password', 'danger');
              return false;
            }

            if (!data.new || data.new.trim() === '') {
              this.showToast('Please enter a new password', 'danger');
              return false;
            }

            if (data.new.length < 6) {
              this.showToast('New password must be at least 6 characters', 'danger');
              return false;
            }

            if (!data.confirm || data.confirm.trim() === '') {
              this.showToast('Please confirm your new password', 'danger');
              return false;
            }

            if (data.new !== data.confirm) {
              this.showToast('New passwords do not match', 'danger');
              return false;
            }

            if (data.current === data.new) {
              this.showToast('New password must be different from current password', 'danger');
              return false;
            }

            this.showToast('Password changed successfully');
            return true;
          }
        }
      ]
    });
    await alert.present();
  }

  async trackOrder() {
    const orders = this.orderService.getOrders();

    if (orders.length === 0) {
      const noOrdersAlert = await this.alertController.create({
        header: 'No Orders Yet',
        message: 'You don\'t have any orders to track. Start shopping to create your first order!',
        buttons: [
          {
            text: 'Go Shopping',
            handler: () => {
              this.router.navigate(['/products']);
            }
          },
          {
            text: 'Close',
            role: 'cancel'
          }
        ]
      });
      await noOrdersAlert.present();
      return;
    }

    // Show list of orders to track
    const orderButtons = orders.map(order => ({
      text: `Order #${order.id} - ₱${order.total.toFixed(2)} (${order.status})`,
      handler: () => {
        this.showOrderDetails(order);
      }
    }));

    orderButtons.push({
      text: 'Cancel',
      handler: () => { }
    });

    const alert = await this.alertController.create({
      header: 'Track Your Orders',
      message: 'Select an order to view details and tracking information:',
      buttons: orderButtons
    });

    await alert.present();
  }

  async showOrderDetails(order: any) {
    const statusInfo = this.getStatusInfo(order.status);

    const alert = await this.alertController.create({
      header: `Order #${order.id}`,
      message: `
        <div style="text-align: left;">
          <p><strong>Status:</strong> ${statusInfo}</p>
          <p><strong>Total:</strong> ₱${order.total.toFixed(2)}</p>
          <p><strong>Payment:</strong> ${order.paymentMethod}</p>
          <p><strong>Address:</strong> ${order.shippingAddress}</p>
          <p><strong>Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
        </div>
      `,
      buttons: [
        {
          text: 'View All Orders',
          handler: () => {
            this.router.navigate(['/orders']);
          }
        },
        {
          text: 'Close',
          role: 'cancel'
        }
      ]
    });

    await alert.present();
  }

  getStatusInfo(status: string): string {
    const statusMap: { [key: string]: string } = {
      'pending': '⏳ Pending Payment - Waiting for payment confirmation',
      'processing': '📦 Processing - Your order is being prepared',
      'shipped': '🚚 Shipped - Your order is on the way',
      'delivered': '✅ Delivered - Order has been delivered',
      'cancelled': '❌ Cancelled - Order was cancelled'
    };
    return statusMap[status] || status;
  }

  async viewReviews() {
    const deliveredOrders = this.orderService.getOrders().filter(order => order.status === 'delivered');

    if (deliveredOrders.length === 0) {
      const alert = await this.alertController.create({
        header: 'No Reviews Yet',
        message: 'You can write reviews for products after your orders are delivered.',
        buttons: [
          {
            text: 'View Orders',
            handler: () => {
              this.router.navigate(['/orders']);
            }
          },
          {
            text: 'Close',
            role: 'cancel'
          }
        ]
      });
      await alert.present();
      return;
    }

    // Show delivered orders that can be reviewed
    const reviewButtons = deliveredOrders.map(order => ({
      text: `Order #${order.id} - ${order.items.length} item(s)`,
      handler: () => {
        this.writeReview(order);
      }
    }));

    reviewButtons.push({
      text: 'Cancel',
      handler: () => { }
    });

    const alert = await this.alertController.create({
      header: 'Write a Review',
      message: 'Select a delivered order to review:',
      buttons: reviewButtons
    });

    await alert.present();
  }

  async writeReview(order: any) {
    const alert = await this.alertController.create({
      header: `Review Order #${order.id}`,
      message: 'Share your experience with this order:',
      inputs: [
        {
          name: 'rating',
          type: 'number',
          placeholder: 'Rating (1-5 stars)',
          min: 1,
          max: 5
        },
        {
          name: 'review',
          type: 'textarea',
          placeholder: 'Write your review here...'
        }
      ],
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Submit Review',
          handler: (data) => {
            if (!data.rating || data.rating.toString().trim() === '') {
              this.showToast('Please enter a rating', 'danger');
              return false;
            }

            // Validate rating is a number
            if (!/^\d+$/.test(data.rating.toString())) {
              this.showToast('Rating must be a number', 'danger');
              return false;
            }

            const rating = parseInt(data.rating);
            if (rating < 1 || rating > 5) {
              this.showToast('Rating must be between 1 and 5', 'danger');
              return false;
            }

            if (!data.review || data.review.trim() === '') {
              this.showToast('Please write a review', 'danger');
              return false;
            }

            if (data.review.trim().length < 10) {
              this.showToast('Review must be at least 10 characters', 'danger');
              return false;
            }

            this.showToast('Thank you for your review!');
            return true;
          }
        }
      ]
    });

    await alert.present();
  }

  async manageReturns() {
    const alert = await this.alertController.create({
      header: 'Returns & Refunds',
      message: 'View your return requests and refund status',
      buttons: [
        { text: 'View Returns', handler: () => this.router.navigate(['/orders']) },
        { text: 'Close', role: 'cancel' }
      ]
    });
    await alert.present();
  }

  async showHelpCenter() {
    const alert = await this.alertController.create({
      header: 'Help Center',
      message: 'How can we help you today?',
      buttons: [
        { text: 'FAQs', handler: () => this.showToast('FAQs coming soon') },
        { text: 'Contact Support', handler: () => this.contactUs() },
        { text: 'Close', role: 'cancel' }
      ]
    });
    await alert.present();
  }

  async contactUs() {
    const alert = await this.alertController.create({
      header: 'Contact Us',
      message: 'Email: support@artea.ph\nPhone: +63 912 345 6789\nHours: Mon-Fri 9AM-6PM',
      buttons: ['OK']
    });
    await alert.present();
  }

  async showAbout() {
    const alert = await this.alertController.create({
      header: 'About ARTEA',
      message: 'ARTEA is a marketplace dedicated to preserving Filipino cultural heritage through authentic handcrafted arts and crafts. A place full of art where creativity meets tradition.\n\nVersion 1.0.0',
      buttons: ['OK']
    });
    await alert.present();
  }

  async showTerms() {
    const alert = await this.alertController.create({
      header: 'Terms & Conditions',
      message: 'By using ARTEA, you agree to our terms of service. All products are authentic Filipino crafts. Returns accepted within 7 days.',
      buttons: ['OK']
    });
    await alert.present();
  }

  async showPrivacy() {
    const alert = await this.alertController.create({
      header: 'Privacy Policy',
      message: 'We protect your personal information. Your data is encrypted and never shared with third parties without consent.',
      buttons: ['OK']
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
