import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      <h2 class="text-2xl font-bold text-gray-900">Notifications</h2>
      
      <div class="space-y-4">
        <div *ngFor="let notification of notifications" 
             class="bg-white border-l-4 p-4 shadow rounded"
             [class.border-green-400]="notification.type === 'approved'"
             [class.border-red-400]="notification.type === 'rejected'"
             [class.border-blue-400]="notification.type === 'info'">
          <div class="flex justify-between items-start">
            <div>
              <h4 class="font-medium text-gray-900">{{notification.title}}</h4>
              <p class="text-sm text-gray-600 mt-1">{{notification.message}}</p>
              <p class="text-xs text-gray-400 mt-2">{{notification.date}}</p>
            </div>
            <span class="px-2 py-1 text-xs rounded-full"
                  [class]="getNotificationClass(notification.type)">
              {{notification.type | titlecase}}
            </span>
          </div>
        </div>
      </div>
    </div>
  `
})
export class NotificationsComponent implements OnInit {
  notifications = [
    {
      type: 'approved',
      title: 'Leave Request Approved',
      message: 'Your annual leave request for Jan 15-17 has been approved by your manager.',
      date: '2024-01-12 10:30 AM'
    },
    {
      type: 'rejected',
      title: 'Leave Request Rejected',
      message: 'Your sick leave request for Feb 20-21 has been rejected. Reason: Insufficient documentation.',
      date: '2024-02-19 2:15 PM'
    }
  ];

  ngOnInit() {}

  getNotificationClass(type: string): string {
    switch(type) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'info': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }
}