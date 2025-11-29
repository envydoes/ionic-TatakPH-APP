// products.page.ts - Updated buyNow method
import { Component, OnInit } from '@angular/core';
import { Router, NavigationExtras } from '@angular/router';
import { ProductService, Product } from '../services/product.service';
import { DatabaseService } from '../services/database.service';
import { NotificationService } from '../services/notification.service';
import { AlertController, ToastController, LoadingController } from '@ionic/angular';

@Component({
  selector: 'app-products',
  templateUrl: './products.page.html',
  styleUrls: ['./products.page.scss'],
  standalone: false
})
export class ProductsPage implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  featuredProduct: Product | null = null;
  searchQuery: string = '';
  showFeatured: boolean = true;
  isLoading: boolean = false;

  constructor(
    private router: Router,
    private productService: ProductService,
    private databaseService: DatabaseService,
    private notificationService: NotificationService,
    private alertController: AlertController,
    private toastController: ToastController,
    private loadingController: LoadingController
  ) {}

  async ngOnInit() {
    await this.initializeAndLoadProducts();
  }

  async ionViewWillEnter() {
    await this.loadProducts();
  }

  async initializeAndLoadProducts() {
    this.isLoading = true;
    const loading = await this.loadingController.create({
      message: 'Loading products...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      await this.databaseService.initializeDatabase();
      let dbProducts = await this.databaseService.getAllProducts();

      if (dbProducts.length === 0) {
        const serviceProducts = this.productService.getAllProducts();
        await this.databaseService.seedProductsFromService(serviceProducts);
        dbProducts = await this.databaseService.getAllProducts();
      }

      this.products = dbProducts;
      this.filteredProducts = [...this.products];
      this.setFeaturedProduct();
    } catch (error) {
      console.error('Error initializing products:', error);
      this.showToast('Error loading products', 'danger');
    } finally {
      this.isLoading = false;
      await loading.dismiss();
    }
  }

  async loadProducts() {
    try {
      this.products = await this.databaseService.getAllProducts();
      this.filteredProducts = [...this.products];
      this.setFeaturedProduct();
    } catch (error) {
      console.error('Error loading products:', error);
    }
  }

  setFeaturedProduct() {
    if (this.products.length > 0) {
      this.featuredProduct = this.products.reduce((prev, current) => 
        (prev.rating > current.rating) ? prev : current
      );
    }
  }

  async onSearchChange() {
    const query = this.searchQuery.toLowerCase().trim();
    
    if (query === '') {
      this.filteredProducts = [...this.products];
      this.showFeatured = true;
    } else {
      this.filteredProducts = await this.databaseService.searchProducts(query);
      this.showFeatured = false;
    }
  }

  async addToCart(product: Product) {
    if (product.stock <= 0) {
      this.showToast('Product is out of stock', 'warning');
      return;
    }

    if (product.id) {
      const success = await this.databaseService.addToCart(product.id, 1);
      if (success) {
        // Create notification for adding to cart
        this.notificationService.createAddToCartNotification(product.name);
        
        // Show low stock alert if stock is low
        if (product.stock <= 5) {
          this.notificationService.createLowStockNotification(product.name);
        }
        
        this.showToast(`${product.name} added to cart!`, 'success');
        await this.loadProducts();
      }
    }
  }

  async buyNow(product: Product) {
    if (product.stock <= 0) {
      this.showToast('Product is out of stock', 'warning');
      return;
    }

    // Navigate directly to checkout page
    this.proceedToCheckout(product);
  }

  private proceedToCheckout(product: Product) {
    // Navigate to checkout page with product data
    const navigationExtras: NavigationExtras = {
      state: {
        items: [{
          product: product,
          quantity: 1
        }]
      }
    };

    this.router.navigate(['/checkout'], navigationExtras);
  }

  private generateOrderId(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `ORD-${timestamp}-${random}`;
  }

  navigateTo(page: string) {
    this.router.navigate([`/${page}`]);
  }

  async showToast(message: string, color: string = 'primary') {
    const toast = await this.toastController.create({
      message: message,
      duration: 2000,
      position: 'bottom',
      color: color
    });
    toast.present();
  }
}