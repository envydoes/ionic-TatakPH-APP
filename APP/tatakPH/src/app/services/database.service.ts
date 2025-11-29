import { Injectable } from '@angular/core';
import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';
import { Capacitor } from '@capacitor/core';
import { Product } from './product.service';

@Injectable({
  providedIn: 'root'
})
export class DatabaseService {
  private sqlite: SQLiteConnection = new SQLiteConnection(CapacitorSQLite);
  private db: SQLiteDBConnection | null = null;
  private isInitialized = false;
  private platform: string = '';

  constructor() {
    this.platform = Capacitor.getPlatform();
  }

  async initializeDatabase(): Promise<void> {
    if (this.isInitialized && this.db) {
      return;
    }

    try {
      const isConnection = await this.sqlite.isConnection('tatakph_db', false);
      
      if (isConnection.result) {
        this.db = await this.sqlite.retrieveConnection('tatakph_db', false);
      } else {
        this.db = await this.sqlite.createConnection(
          'tatakph_db',
          false,
          'no-encryption',
          1,
          false
        );
      }

      await this.db.open();
      await this.createTables();

      this.isInitialized = true;
      console.log('Database initialized successfully');
    } catch (error) {
      console.error('Error initializing database:', error);
      throw error;
    }
  }

  private async createTables(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    const createProductsTable = `
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        price REAL NOT NULL,
        image TEXT,
        category TEXT,
        rating REAL DEFAULT 0,
        sold INTEGER DEFAULT 0,
        stock INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `;

    const createCartTable = `
      CREATE TABLE IF NOT EXISTS cart (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      );
    `;

    try {
      await this.db.execute(createProductsTable);
      await this.db.execute(createCartTable);
      console.log('Tables created successfully');
    } catch (error) {
      console.error('Error creating tables:', error);
      throw error;
    }
  }

  async createProduct(product: Product): Promise<number> {
    if (!this.db) await this.initializeDatabase();
    if (!this.db) throw new Error('Database not initialized');

    const query = `
      INSERT INTO products (name, description, price, image, category, rating, sold, stock)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?);
    `;

    try {
      const result = await this.db.run(query, [
        product.name,
        product.description || '',
        product.price,
        product.image || '',
        product.category || 'General',
        product.rating || 0,
        product.sold || 0,
        product.stock || 0
      ]);

      return result.changes?.lastId || -1;
    } catch (error) {
      console.error('Error creating product:', error);
      throw error;
    }
  }

  async getAllProducts(): Promise<Product[]> {
    if (!this.db) await this.initializeDatabase();
    if (!this.db) throw new Error('Database not initialized');

    const query = 'SELECT * FROM products ORDER BY created_at DESC;';

    try {
      const result = await this.db.query(query);
      return result.values || [];
    } catch (error) {
      console.error('Error getting products:', error);
      return [];
    }
  }

  async getProductById(id: number): Promise<Product | null> {
    if (!this.db) await this.initializeDatabase();
    if (!this.db) throw new Error('Database not initialized');

    const query = 'SELECT * FROM products WHERE id = ?;';

    try {
      const result = await this.db.query(query, [id]);
      return result.values && result.values.length > 0 ? result.values[0] : null;
    } catch (error) {
      console.error('Error getting product:', error);
      return null;
    }
  }

  async updateProduct(id: number, product: Product): Promise<boolean> {
    if (!this.db) await this.initializeDatabase();
    if (!this.db) throw new Error('Database not initialized');

    const query = `
      UPDATE products 
      SET name = ?, description = ?, price = ?, image = ?, 
          category = ?, rating = ?, sold = ?, stock = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?;
    `;

    try {
      const result = await this.db.run(query, [
        product.name,
        product.description || '',
        product.price,
        product.image || '',
        product.category || 'General',
        product.rating || 0,
        product.sold || 0,
        product.stock || 0,
        id
      ]);

      return (result.changes?.changes || 0) > 0;
    } catch (error) {
      console.error('Error updating product:', error);
      return false;
    }
  }

  async deleteProduct(id: number): Promise<boolean> {
    if (!this.db) await this.initializeDatabase();
    if (!this.db) throw new Error('Database not initialized');

    const query = 'DELETE FROM products WHERE id = ?;';

    try {
      const result = await this.db.run(query, [id]);
      return (result.changes?.changes || 0) > 0;
    } catch (error) {
      console.error('Error deleting product:', error);
      return false;
    }
  }

  async searchProducts(searchTerm: string): Promise<Product[]> {
    if (!this.db) await this.initializeDatabase();
    if (!this.db) throw new Error('Database not initialized');

    const query = `
      SELECT * FROM products 
      WHERE name LIKE ? OR description LIKE ? OR category LIKE ?
      ORDER BY created_at DESC;
    `;

    const searchPattern = `%${searchTerm}%`;

    try {
      const result = await this.db.query(query, [searchPattern, searchPattern, searchPattern]);
      return result.values || [];
    } catch (error) {
      console.error('Error searching products:', error);
      return [];
    }
  }

  async getProductsByCategory(category: string): Promise<Product[]> {
    if (!this.db) await this.initializeDatabase();
    if (!this.db) throw new Error('Database not initialized');

    const query = 'SELECT * FROM products WHERE category = ? ORDER BY created_at DESC;';

    try {
      const result = await this.db.query(query, [category]);
      return result.values || [];
    } catch (error) {
      console.error('Error getting products by category:', error);
      return [];
    }
  }

  async addToCart(productId: number, quantity: number = 1): Promise<boolean> {
    if (!this.db) await this.initializeDatabase();
    if (!this.db) throw new Error('Database not initialized');

    try {
      const checkQuery = 'SELECT * FROM cart WHERE product_id = ?;';
      const checkResult = await this.db.query(checkQuery, [productId]);

      if (checkResult.values && checkResult.values.length > 0) {
        const updateQuery = 'UPDATE cart SET quantity = quantity + ? WHERE product_id = ?;';
        const result = await this.db.run(updateQuery, [quantity, productId]);
        return (result.changes?.changes || 0) > 0;
      } else {
        const insertQuery = 'INSERT INTO cart (product_id, quantity) VALUES (?, ?);';
        const result = await this.db.run(insertQuery, [productId, quantity]);
        return (result.changes?.lastId || 0) > 0;
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      return false;
    }
  }

  async getCartItems(): Promise<any[]> {
    if (!this.db) await this.initializeDatabase();
    if (!this.db) throw new Error('Database not initialized');

    const query = `
      SELECT c.id as cart_id, c.quantity, c.created_at as added_at,
             p.id, p.name, p.description, p.price, p.image, p.category, p.rating, p.stock
      FROM cart c
      INNER JOIN products p ON c.product_id = p.id
      ORDER BY c.created_at DESC;
    `;

    try {
      const result = await this.db.query(query);
      return result.values || [];
    } catch (error) {
      console.error('Error getting cart items:', error);
      return [];
    }
  }

  async updateCartQuantity(cartId: number, quantity: number): Promise<boolean> {
    if (!this.db) await this.initializeDatabase();
    if (!this.db) throw new Error('Database not initialized');

    const query = 'UPDATE cart SET quantity = ? WHERE id = ?;';

    try {
      const result = await this.db.run(query, [quantity, cartId]);
      return (result.changes?.changes || 0) > 0;
    } catch (error) {
      console.error('Error updating cart quantity:', error);
      return false;
    }
  }

  async removeFromCart(cartId: number): Promise<boolean> {
    if (!this.db) await this.initializeDatabase();
    if (!this.db) throw new Error('Database not initialized');

    const query = 'DELETE FROM cart WHERE id = ?;';

    try {
      const result = await this.db.run(query, [cartId]);
      return (result.changes?.changes || 0) > 0;
    } catch (error) {
      console.error('Error removing from cart:', error);
      return false;
    }
  }

  async clearCart(): Promise<boolean> {
    if (!this.db) await this.initializeDatabase();
    if (!this.db) throw new Error('Database not initialized');

    const query = 'DELETE FROM cart;';

    try {
      await this.db.run(query);
      return true;
    } catch (error) {
      console.error('Error clearing cart:', error);
      return false;
    }
  }

  async seedProductsFromService(products: Product[]): Promise<void> {
    for (const product of products) {
      try {
        await this.createProduct(product);
      } catch (error) {
        console.error('Error seeding product:', error);
      }
    }
    console.log('Products seeded from ProductService');
  }

  async closeDatabase(): Promise<void> {
    if (this.db) {
      try {
        await this.db.close();
        await this.sqlite.closeConnection('tatakph_db', false);
        this.db = null;
        this.isInitialized = false;
        console.log('Database closed successfully');
      } catch (error) {
        console.error('Error closing database:', error);
      }
    }
  }
}