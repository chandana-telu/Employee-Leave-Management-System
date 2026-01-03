import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-dashboard.component.html'
})
export class AdminDashboardComponent {

  // Later this data will come from backend APIs
  stats = {
    totalEmployees: 124,
    pendingRequests: 8,
    onLeaveToday: 3,
    issuesReported: 1
  };

  pendingRequests = [
    {
      employee: 'John Doe',
      leaveType: 'Vacation',
      dates: 'Dec 20 - Dec 28',
      days: 7,
      reason: 'Family trip'
    },
    {
      employee: 'Jane Smith',
      leaveType: 'Sick Leave',
      dates: 'Nov 15',
      days: 1,
      reason: 'Unwell'
    }
  ];

  approve(request: any) {
    console.log('Approved:', request);
    // TODO: call backend approve API
  }

  deny(request: any) {
    console.log('Denied:', request);
    // TODO: call backend deny API
  }

  logout() {
    console.log('Logout clicked');
    // TODO: clear token and redirect to login
  }
}
