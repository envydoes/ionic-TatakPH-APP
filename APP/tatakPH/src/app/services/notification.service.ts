import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Notification {
    id: string;
    title: string;
    message: string;
    time: string;
    isRead: boolean;
    type: 'order' | 'message' | 'promotion' | 'system';
    createdAt: Date;
    orderId?: string;
    orderAmount?: number;
    productName?: string;
}

@Injectable({
    providedIn: 'root'
})
export class NotificationService {
    private notifications: Notification[] = [];
    private notificationsSubject = new BehaviorSubject<Notification[]>(this.notifications);
    public notifications$: Observable<Notification[]> = this.notificationsSubject.asObservable();

    private unreadCountSubject = new BehaviorSubject<number>(0);
    public unreadCount$: Observable<number> = this.unreadCountSubject.asObservable();

    constructor() {
        this.loadNotifications();
    }

    private loadNotifications() {
        const stored = localStorage.getItem('notifications');
        if (stored) {
            this.notifications = JSON.parse(stored).map((n: any) => ({
                ...n,
                createdAt: new Date(n.createdAt)
            }));
            this.updateUnreadCount();
        }
    }

    private saveNotifications() {
        localStorage.setItem('notifications', JSON.stringify(this.notifications));
    }

    private updateUnreadCount() {
        const count = this.notifications.filter(n => !n.isRead).length;
        this.unreadCountSubject.next(count);
    }

    private formatTime(date: Date): string {
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        if (days < 7) return `${days}d ago`;
        return date.toLocaleDateString();
    }

    getNotifications(): Notification[] {
        return this.notifications;
    }

    getUnreadNotifications(): Notification[] {
        return this.notifications.filter(n => !n.isRead);
    }

    getReadNotifications(): Notification[] {
        return this.notifications.filter(n => n.isRead);
    }

    getUnreadCount(): number {
        return this.notifications.filter(n => !n.isRead).length;
    }

    markAsRead(notificationId: string) {
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification) {
            notification.isRead = true;
            this.saveNotifications();
            this.notificationsSubject.next(this.notifications);
            this.updateUnreadCount();
        }
    }

    markAllAsRead() {
        this.notifications.forEach(n => n.isRead = true);
        this.saveNotifications();
        this.notificationsSubject.next(this.notifications);
        this.updateUnreadCount();
    }

    addNotification(notification: Omit<Notification, 'id' | 'createdAt' | 'time'>) {
        const now = new Date();
        const newNotification: Notification = {
            ...notification,
            id: Date.now().toString(),
            createdAt: now,
            time: this.formatTime(now)
        };
        this.notifications.unshift(newNotification);
        this.saveNotifications();
        this.notificationsSubject.next(this.notifications);
        this.updateUnreadCount();
    }

    deleteNotification(notificationId: string) {
        this.notifications = this.notifications.filter(n => n.id !== notificationId);
        this.saveNotifications();
        this.notificationsSubject.next(this.notifications);
        this.updateUnreadCount();
    }

    // Purchase-specific notification methods
    createOrderPlacedNotification(productName: string, orderId: string, amount: number) {
        this.addNotification({
            title: 'Order Placed Successfully! 🎉',
            message: `Your order for ${productName} has been placed. Order ID: ${orderId}`,
            isRead: false,
            type: 'order',
            orderId: orderId,
            orderAmount: amount,
            productName: productName
        });
    }

    createOrderConfirmedNotification(productName: string, orderId: string) {
        this.addNotification({
            title: 'Order Confirmed ✅',
            message: `Your order for ${productName} has been confirmed and is being prepared.`,
            isRead: false,
            type: 'order',
            orderId: orderId,
            productName: productName
        });
    }

    createOrderShippedNotification(productName: string, orderId: string) {
        this.addNotification({
            title: 'Order Shipped 🚚',
            message: `Your order for ${productName} has been shipped and is on its way!`,
            isRead: false,
            type: 'order',
            orderId: orderId,
            productName: productName
        });
    }

    createOrderDeliveredNotification(productName: string, orderId: string) {
        this.addNotification({
            title: 'Order Delivered 📦',
            message: `Your order for ${productName} has been delivered. Enjoy your purchase!`,
            isRead: false,
            type: 'order',
            orderId: orderId,
            productName: productName
        });
    }

    createAddToCartNotification(productName: string) {
        this.addNotification({
            title: 'Added to Cart 🛒',
            message: `${productName} has been added to your cart.`,
            isRead: false,
            type: 'system',
            productName: productName
        });
    }

    createPaymentSuccessNotification(orderId: string, amount: number) {
        this.addNotification({
            title: 'Payment Successful 💳',
            message: `Your payment of ₱${amount.toFixed(2)} has been processed successfully.`,
            isRead: false,
            type: 'order',
            orderId: orderId,
            orderAmount: amount
        });
    }

    createLowStockNotification(productName: string) {
        this.addNotification({
            title: 'Low Stock Alert ⚠️',
            message: `${productName} is running low on stock. Order now before it's gone!`,
            isRead: false,
            type: 'promotion',
            productName: productName
        });
    }
}