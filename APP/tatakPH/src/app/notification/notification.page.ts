import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { NotificationService, Notification } from '../services/notification.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-notification',
  templateUrl: './notification.page.html',
  styleUrls: ['./notification.page.scss'],
  standalone: false
})
export class NotificationPage implements OnInit, OnDestroy {
  activeTab: string = 'unread';
  readNotifications: Notification[] = [];
  unreadNotifications: Notification[] = [];
  unreadCount: number = 0;
  
  private notificationSubscription?: Subscription;

  constructor(
    private router: Router,
    private notificationService: NotificationService
  ) { }

  ngOnInit() {
    // Subscribe to real-time notification updates
    this.notificationSubscription = this.notificationService.notifications$.subscribe(() => {
      this.loadNotifications();
    });
    
    this.loadNotifications();
    
    // Auto-switch to unread tab if there are unread notifications
    if (this.unreadNotifications.length > 0) {
      this.activeTab = 'unread';
    }
  }

  ngOnDestroy() {
    if (this.notificationSubscription) {
      this.notificationSubscription.unsubscribe();
    }
  }

  ionViewWillEnter() {
    this.loadNotifications();
  }

  loadNotifications() {
    this.readNotifications = this.notificationService.getReadNotifications();
    this.unreadNotifications = this.notificationService.getUnreadNotifications();
    this.unreadCount = this.notificationService.getUnreadCount();
    
    // Update notification times (for "time ago" format)
    this.updateNotificationTimes();
  }

  private updateNotificationTimes() {
    const updateTime = (notification: Notification) => {
      const now = new Date();
      const diff = now.getTime() - new Date(notification.createdAt).getTime();
      const minutes = Math.floor(diff / 60000);
      const hours = Math.floor(diff / 3600000);
      const days = Math.floor(diff / 86400000);

      if (minutes < 1) notification.time = 'Just now';
      else if (minutes < 60) notification.time = `${minutes}m ago`;
      else if (hours < 24) notification.time = `${hours}h ago`;
      else if (days < 7) notification.time = `${days}d ago`;
      else notification.time = new Date(notification.createdAt).toLocaleDateString();
    };

    this.readNotifications.forEach(updateTime);
    this.unreadNotifications.forEach(updateTime);
  }

  switchTab(tab: string) {
    this.activeTab = tab;
  }

  navigateTo(page: string) {
    this.router.navigate([`/${page}`]).catch(err => {
      console.log('Navigation error:', err);
    });
  }

  markAsRead(notification: Notification) {
    if (!notification.isRead) {
      this.notificationService.markAsRead(notification.id);
      
      // Smooth transition to read tab
      setTimeout(() => {
        this.activeTab = 'read';
      }, 300);
    }
  }

  markAllAsRead() {
    this.notificationService.markAllAsRead();
  }

  deleteNotification(notification: Notification) {
    this.notificationService.deleteNotification(notification.id);
  }

  clearAllRead() {
    this.readNotifications.forEach(notification => {
      this.notificationService.deleteNotification(notification.id);
    });
  }

  getNotificationIcon(type: string): string {
    switch(type) {
      case 'order': return 'bag-check-outline';
      case 'message': return 'chatbubble-outline';
      case 'promotion': return 'pricetag-outline';
      case 'system': return 'information-circle-outline';
      default: return 'notifications-outline';
    }
  }

  goBack() {
    this.router.navigate(['/home']);
  }
}