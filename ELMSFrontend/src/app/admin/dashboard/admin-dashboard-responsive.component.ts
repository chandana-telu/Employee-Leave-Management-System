import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="h-full overflow-auto p-4">
      <div class="max-w-7xl mx-auto space-y-4">
        <h1 class="text-2xl font-bold text-gray-900">Admin Dashboard</h1>

        <!-- Stats Cards -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white overflow-hidden shadow rounded-lg">
            <div class="p-4">
              <div class="flex items-center">
                <div class="h-6 w-6 bg-blue-500 rounded-md flex items-center justify-center">
                  <svg class="h-4 w-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 515.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 919.288 0M15 7a3 3 0 11-6 0 3 3 0 616 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                  </svg>
                </div>
                <div class="ml-3 flex-1">
                  <dt class="text-xs font-medium text-gray-500 truncate">Total Employees</dt>
                  <dd class="text-lg font-medium text-gray-900">{{ stats?.totalEmployees || 0 }}</dd>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white overflow-hidden shadow rounded-lg">
            <div class="p-4">
              <div class="flex items-center">
                <div class="h-6 w-6 bg-green-500 rounded-md flex items-center justify-center">
                  <svg class="h-4 w-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                  </svg>
                </div>
                <div class="ml-3 flex-1">
                  <dt class="text-xs font-medium text-gray-500 truncate">Leaves This Month</dt>
                  <dd class="text-lg font-medium text-gray-900">{{ stats?.leavesThisMonth || 0 }}</dd>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white overflow-hidden shadow rounded-lg">
            <div class="p-4">
              <div class="flex items-center">
                <div class="h-6 w-6 bg-yellow-500 rounded-md flex items-center justify-center">
                  <svg class="h-4 w-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                </div>
                <div class="ml-3 flex-1">
                  <dt class="text-xs font-medium text-gray-500 truncate">Pending Requests</dt>
                  <dd class="text-lg font-medium text-gray-900">{{ stats?.pendingRequests || 0 }}</dd>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white overflow-hidden shadow rounded-lg">
            <div class="p-4">
              <div class="flex items-center">
                <div class="h-6 w-6 bg-red-500 rounded-md flex items-center justify-center">
                  <svg class="h-4 w-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                </div>
                <div class="ml-3 flex-1">
                  <dt class="text-xs font-medium text-gray-500 truncate">On Leave Today</dt>
                  <dd class="text-lg font-medium text-gray-900">{{ stats?.onLeaveToday || 0 }}</dd>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Manager Leave Requests -->
        <div class="bg-white shadow rounded-lg">
          <div class="px-4 py-3 border-b border-gray-200">
            <h3 class="text-lg font-medium text-gray-900">Manager Leave Requests</h3>
          </div>
          <div class="overflow-x-auto max-h-64">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50 sticky top-0">
                <tr>
                  <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Manager</th>
                  <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Dates</th>
                  <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Days</th>
                  <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th class="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                <tr *ngFor="let request of managerRequests" class="hover:bg-gray-50">
                  <td class="px-4 py-2 whitespace-nowrap">
                    <div class="flex items-center">
                      <div class="h-6 w-6 bg-gray-300 rounded-full flex items-center justify-center">
                        <span class="text-xs font-medium text-gray-700">{{ request.managerName?.charAt(0) }}</span>
                      </div>
                      <div class="ml-2">
                        <div class="text-sm font-medium text-gray-900">{{ request.managerName }}</div>
                      </div>
                    </div>
                  </td>
                  <td class="px-4 py-2 whitespace-nowrap">
                    <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {{ request.leaveType }}
                    </span>
                  </td>
                  <td class="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{{ request.startDate | date:'MMM dd' }} - {{ request.endDate | date:'MMM dd' }}</td>
                  <td class="px-4 py-2 whitespace-nowrap text-sm text-gray-500 font-medium">{{ request.totalDays }}</td>
                  <td class="px-4 py-2 whitespace-nowrap">
                    <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
                          [ngClass]="getStatusClass(request.status)">
                      {{ request.status }}
                    </span>
                  </td>
                  <td class="px-4 py-2 whitespace-nowrap text-right text-sm font-medium">
                    <button *ngIf="request.status === 'PENDING'" 
                            (click)="approveRequest(request.id)"
                            class="text-green-600 hover:text-green-900 mr-2">Approve</button>
                    <button *ngIf="request.status === 'PENDING'" 
                            (click)="rejectRequest(request.id)"
                            class="text-red-600 hover:text-red-900">Reject</button>
                  </td>
                </tr>
                <tr *ngIf="managerRequests.length === 0">
                  <td colspan="6" class="px-4 py-8 text-center text-gray-500">No manager leave requests found</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AdminDashboardComponent implements OnInit {
  stats = {
    totalEmployees: 0,
    leavesThisMonth: 0,
    pendingRequests: 0,
    onLeaveToday: 0
  };
  
  managerRequests: any[] = [];

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    console.log('Admin dashboard initializing...');
    console.log('Initial stats:', this.stats);
    this.loadDashboardStats();
    this.loadManagerRequests();
    
    // Debug: Check stats after a delay
    setTimeout(() => {
      console.log('Stats after loading:', this.stats);
    }, 2000);
  }

  loadDashboardStats() {
    this.http.get<any>('http://localhost:8080/api/admin/dashboard/stats').subscribe({
      next: (data) => {
        console.log('Admin dashboard stats loaded:', data);
        this.stats = { ...data }; // Create new object reference
        this.cdr.detectChanges(); // Force change detection
      },
      error: (error) => {
        console.error('Error loading admin stats:', error);
        // Set default values if API fails
        this.stats = {
          totalEmployees: 0,
          leavesThisMonth: 0,
          pendingRequests: 0,
          onLeaveToday: 0
        };
        this.cdr.detectChanges();
      }
    });
  }

  loadManagerRequests() {
    this.http.get<any[]>('http://localhost:8080/api/admin/manager-requests').subscribe({
      next: (data) => {
        console.log('Manager requests loaded:', data);
        this.managerRequests = [...data]; // Create new array reference
        this.cdr.detectChanges(); // Force change detection
      },
      error: (error) => {
        console.error('Error loading manager requests:', error);
        this.managerRequests = [];
        this.cdr.detectChanges();
      }
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'APPROVED': return 'bg-green-100 text-green-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  approveRequest(id: number) {
    this.http.put(`http://localhost:8080/api/admin/approve-request/${id}`, {}).subscribe({
      next: () => this.loadManagerRequests(),
      error: (error) => console.error('Error approving request:', error)
    });
  }

  rejectRequest(id: number) {
    this.http.put(`http://localhost:8080/api/admin/reject-request/${id}`, {}).subscribe({
      next: () => this.loadManagerRequests(),
      error: (error) => console.error('Error rejecting request:', error)
    });
  }
}