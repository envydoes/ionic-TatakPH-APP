import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { CartItem } from './cart.service';

export interface Order {
    id: string;
    items: CartItem[];
    total: number;
    status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
    createdAt: Date;
    shippingAddress?: string;
    paymentMethod?: string;
}

@Injectable({
    providedIn: 'root'
})
export class OrderService {
    private orders: Order[] = [];
    private ordersSubject = new BehaviorSubject<Order[]>([]);
    public orders$: Observable<Order[]> = this.ordersSubject.asObservable();

    constructor() {
        // No localStorage - fresh start every time
    }

    createOrder(items: CartItem[], shippingAddress?: string, paymentMethod?: string): Order {
        const order: Order = {
            id: this.generateOrderId(),
            items: items,
            total: items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0),
            status: 'pending',
            createdAt: new Date(),
            shippingAddress,
            paymentMethod
        };

        this.orders.unshift(order);
        this.ordersSubject.next(this.orders);
        return order;
    }

    private generateOrderId(): string {
        return 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    }

    getOrders(): Order[] {
        return this.orders;
    }

    getOrderById(id: string): Order | undefined {
        return this.orders.find(order => order.id === id);
    }

    getOrdersByStatus(status: string): Order[] {
        return this.orders.filter(order => order.status === status);
    }

    updateOrderStatus(orderId: string, status: Order['status']) {
        const order = this.orders.find(o => o.id === orderId);
        if (order) {
            order.status = status;
            this.ordersSubject.next(this.orders);
        }
    }

    cancelOrder(orderId: string) {
        this.updateOrderStatus(orderId, 'cancelled');
    }
}
