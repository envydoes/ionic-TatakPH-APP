import { Injectable } from '@angular/core';

export interface Product {
  id?: number;
  name: string;
  price: number;
  image: string;
  rating: number;
  sold: number;
  description: string;
  category: string;
  stock: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private products: Product[] = [
    {
      id: 1,
      name: 'ABANIKO (Pamaypay)',
      price: 50,
      image: 'assets/images/abaniko.jpg',
      rating: 4.5,
      sold: 120,
      description: 'Traditional hand fan made from bamboo and palm leaves. Perfect for hot weather and cultural events.',
      category: 'Accessories',
      stock: 50
    },
    {
      id: 2,
      name: 'ABACA BASKET',
      price: 150,
      image: 'assets/images/abaca-basket.jpg',
      rating: 4.8,
      sold: 85,
      description: 'Eco-friendly basket woven from abaca fibers. Great for storage and home decoration.',
      category: 'Home Decor',
      stock: 30
    },
    {
      id: 3,
      name: 'BANIG',
      price: 100,
      image: 'assets/images/banig.jpg',
      rating: 4.2,
      sold: 60,
      description: 'Handwoven mat made from dried palm leaves. Traditional Filipino sleeping mat.',
      category: 'Home Decor',
      stock: 25
    },
    {
      id: 4,
      name: 'BAKYA',
      price: 200,
      image: 'assets/images/bakya.jpg',
      rating: 4.7,
      sold: 150,
      description: 'Traditional wooden slippers, lightweight and durable. Comfortable for everyday wear.',
      category: 'Footwear',
      stock: 40
    },
    {
      id: 5,
      name: 'BARONG TAGALOG',
      price: 1200,
      image: 'assets/images/barong.jpg',
      rating: 4.9,
      sold: 75,
      description: 'Elegant traditional Filipino formal wear made from piña or jusi fabric. Perfect for weddings and formal events.',
      category: 'Clothing',
      stock: 15
    },
    {
      id: 6,
      name: 'SALAKOT',
      price: 300,
      image: 'assets/images/salakot.jpg',
      rating: 4.6,
      sold: 95,
      description: 'Traditional wide-brimmed hat made from rattan or bamboo. Protects from sun and rain.',
      category: 'Accessories',
      stock: 35
    },
    {
      id: 7,
      name: 'BAYONG',
      price: 180,
      image: 'assets/images/bayong.jpg',
      rating: 4.4,
      sold: 110,
      description: 'Handwoven native bag made from pandan leaves. Eco-friendly alternative to plastic bags.',
      category: 'Bags',
      stock: 45
    },
    {
      id: 8,
      name: 'KATIPUNAN FLAG',
      price: 500,
      image: 'assets/images/flag.jpg',
      rating: 4.8,
      sold: 40,
      description: 'Historical flag symbolizing the Philippine revolution. Great for collectors and patriots.',
      category: 'Collectibles',
      stock: 20
    },
    {
      id: 9,
      name: 'WOODEN SPOON & FORK',
      price: 80,
      image: 'assets/images/wooden-utensils.jpg',
      rating: 4.3,
      sold: 200,
      description: 'Eco-friendly wooden utensils perfect for traditional dining. Set of spoon and fork.',
      category: 'Kitchenware',
      stock: 100
    },
    {
      id: 10,
      name: 'JEEPNEY MINIATURE',
      price: 800,
      image: 'assets/images/jeepney.jpg',
      rating: 4.9,
      sold: 55,
      description: 'Colorful miniature model of the iconic Philippine jeepney. Perfect souvenir or display piece.',
      category: 'Collectibles',
      stock: 25
    }
  ];

  constructor() { }

  getAllProducts(): Product[] {
    return this.products;
  }

  getProductById(id: number): Product | undefined {
    return this.products.find(p => p.id === id);
  }

  searchProducts(query: string): Product[] {
    const lowerQuery = query.toLowerCase();
    return this.products.filter(p =>
      p.name.toLowerCase().includes(lowerQuery) ||
      p.description.toLowerCase().includes(lowerQuery) ||
      p.category.toLowerCase().includes(lowerQuery)
    );
  }

  getProductsByCategory(category: string): Product[] {
    return this.products.filter(p => p.category === category);
  }

  getCategories(): string[] {
    return [...new Set(this.products.map(p => p.category))];
  }
}