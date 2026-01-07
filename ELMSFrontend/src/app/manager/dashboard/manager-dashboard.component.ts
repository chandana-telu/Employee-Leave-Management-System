import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-manager-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div class="bg-white overflow-hidden shadow rounded-lg">
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <div class="h-8 w-8 bg-yellow-500 rounded-md flex items-center justify-center">
                  <svg class="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                </div>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">Pending Approvals</dt>
                  <dd class="text-lg font-medium text-gray-900">{{ stats.pendingApprovals }}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white overflow-hidden shadow rounded-lg">
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <div class="h-8 w-8 bg-blue-500 rounded-md flex items-center justify-center">
                  <svg class="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                  </svg>
                </div>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">Team Members</dt>
                  <dd class="text-lg font-medium text-gray-900">{{ stats.teamMembers }}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white overflow-hidden shadow rounded-lg">
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <div class="h-8 w-8 bg-green-500 rounded-md flex items-center justify-center">
                  <svg class="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                </div>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">On Leave Today</dt>
                  <dd class="text-lg font-medium text-gray-900">{{ stats.onLeaveToday }}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white overflow-hidden shadow rounded-lg">
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <div class="h-8 w-8 bg-purple-500 rounded-md flex items-center justify-center">
                  <svg class="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                  </svg>
                </div>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">Upcoming Leaves</dt>
                  <dd class="text-lg font-medium text-gray-900">{{ stats.upcomingLeaves }}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Team Members on Leave Today -->
      <div class="bg-white shadow rounded-lg" *ngIf="teamLeavesToday.length > 0">
        <div class="px-6 py-4 border-b border-gray-200">
          <h3 class="text-lg font-medium text-gray-900">Team Members on Leave Today</h3>
        </div>
        <div class="p-6">
          <div class="space-y-3">
            <div *ngFor="let leave of teamLeavesToday" class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <span class="font-medium text-gray-900">{{ leave.employeeName }}</span>
                <span class="ml-2 text-sm text-gray-500">{{ leave.leaveType }}</span>
              </div>
              <span class="text-sm text-gray-500">Until {{ leave.endDate | date:'MMM dd' }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Upcoming Team Leaves -->
      <!-- Removed upcoming team leaves table -->

      <!-- Pending Approvals with Enhanced Features -->
      <div class="bg-white shadow rounded-lg">
        <div class="px-6 py-4 border-b border-gray-200">
          <div class="flex justify-between items-center">
            <div>
              <h3 class="text-lg font-medium text-gray-900">Leave Request Management</h3>
              <p class="mt-1 text-sm text-gray-500">Review, approve, and manage team leave requests</p>
            </div>
            <div class="flex space-x-3">
              <select [(ngModel)]="statusFilter" (ngModelChange)="applyFilters()" 
                      class="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500">
                <option value="">All Status</option>
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
              </select>
              <select [(ngModel)]="leaveTypeFilter" (ngModelChange)="applyFilters()" 
                      class="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500">
                <option value="">All Types</option>
                <option *ngFor="let type of leaveTypes" [value]="type.name">{{ type.name }}</option>
              </select>
            </div>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Leave Type</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dates</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Days</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Balance</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Overlap</th>
                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr *ngFor="let request of filteredRequests" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center">
                    <div class="h-10 w-10 bg-gray-300 rounded-full flex items-center justify-center">
                      <span class="text-sm font-medium text-gray-700">{{ request.employeeName?.charAt(0) }}</span>
                    </div>
                    <div class="ml-4">
                      <div class="text-sm font-medium text-gray-900">{{ request.employeeName }}</div>
                      <div class="text-sm text-gray-500">{{ request.reason || 'No reason provided' }}</div>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                        [ngClass]="getLeaveTypeClass(request.leaveType)">
                    {{ request.leaveType }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ request.startDate | date:'MMM dd' }} - {{ request.endDate | date:'MMM dd' }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-medium">{{ request.totalDays }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ request.remainingBalance }} days</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                        [ngClass]="getStatusClass(request.status)">
                    {{ request.status }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span *ngIf="request.hasOverlap" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    ⚠️ {{ request.overlappingCount }}
                  </span>
                  <span *ngIf="!request.hasOverlap" class="text-sm text-green-600">✓ Clear</span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div class="flex justify-end items-center space-x-2">
                    <button *ngIf="request.status === 'PENDING'" 
                            (click)="viewRequestDetails(request)"
                            class="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors">
                      View
                    </button>
                    <button *ngIf="request.status === 'PENDING'" 
                            (click)="quickApprove(request.id)"
                            class="px-3 py-1 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors">
                      Approve
                    </button>
                    <button *ngIf="request.status === 'PENDING'" 
                            (click)="openRejectModal(request)"
                            class="px-3 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors">
                      Reject
                    </button>
                    <span *ngIf="request.status !== 'PENDING'" class="text-xs text-gray-500">
                      {{ request.status === 'APPROVED' ? 'Approved' : 'Rejected' }}
                    </span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Request Details Modal -->
    <div *ngIf="showDetailsModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div class="relative top-20 mx-auto p-5 border w-2/3 max-w-4xl shadow-lg rounded-md bg-white">
        <div class="mt-3">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Leave Request Details</h3>
          <div *ngIf="selectedRequest" class="grid grid-cols-2 gap-6">
            <div>
              <h4 class="font-medium text-gray-900 mb-3">Request Information</h4>
              <div class="space-y-2 text-sm">
                <div><span class="font-medium">Employee:</span> {{ selectedRequest.employeeName }}</div>
                <div><span class="font-medium">Leave Type:</span> {{ selectedRequest.leaveType }}</div>
                <div><span class="font-medium">Start Date:</span> {{ selectedRequest.startDate | date:'fullDate' }}</div>
                <div><span class="font-medium">End Date:</span> {{ selectedRequest.endDate | date:'fullDate' }}</div>
                <div><span class="font-medium">Total Days:</span> {{ selectedRequest.totalDays }}</div>
                <div><span class="font-medium">Applied On:</span> {{ selectedRequest.appliedOn | date:'fullDate' }}</div>
                <div><span class="font-medium">Reason:</span></div>
                <div class="bg-gray-50 p-3 rounded">{{ selectedRequest.reason || 'No reason provided' }}</div>
              </div>
            </div>
            <div>
              <h4 class="font-medium text-gray-900 mb-3">Leave Balance & Impact</h4>
              <div class="space-y-2 text-sm">
                <div><span class="font-medium">Current Balance:</span> {{ selectedRequest.remainingBalance }} days</div>
                <div><span class="font-medium">After Approval:</span> {{ selectedRequest.remainingBalance - selectedRequest.totalDays }} days</div>
                <div class="mt-4">
                  <span class="font-medium">Team Overlap:</span>
                  <div *ngIf="selectedRequest.hasOverlap" class="text-red-600 mt-1">
                    ⚠️ {{ selectedRequest.overlappingCount }} team member(s) will be on leave during this period
                  </div>
                  <div *ngIf="!selectedRequest.hasOverlap" class="text-green-600 mt-1">
                    ✓ No team conflicts during this period
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="flex justify-end space-x-3 mt-6">
            <button (click)="closeDetailsModal()" class="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400">Close</button>
            <button *ngIf="selectedRequest?.status === 'PENDING'" 
                    (click)="quickApprove(selectedRequest.id); closeDetailsModal()" 
                    class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">Approve</button>
            <button *ngIf="selectedRequest?.status === 'PENDING'" 
                    (click)="openRejectModal(selectedRequest); closeDetailsModal()" 
                    class="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">Reject</button>
          </div>
        </div>
      </div>
    </div>
    <div *ngIf="showRejectModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div class="mt-3">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Reject Leave Request</h3>
          <p class="text-sm text-gray-500 mb-4">Please provide a reason for rejecting {{ selectedRequest?.employeeName }}'s leave request.</p>
          <textarea 
            [(ngModel)]="rejectComments" 
            class="w-full p-3 border border-gray-300 rounded-md" 
            rows="4" 
            placeholder="Enter rejection reason..."></textarea>
          <div class="flex justify-end space-x-3 mt-4">
            <button (click)="closeRejectModal()" class="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400">Cancel</button>
            <button (click)="confirmReject()" class="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">Reject</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class ManagerDashboardComponent implements OnInit {
  pendingRequests: any[] = [];
  filteredRequests: any[] = [];
  teamLeavesToday: any[] = [];
  leaveTypes: any[] = [];
  showRejectModal = false;
  showDetailsModal = false;
  selectedRequest: any = null;
  rejectComments = '';
  managerId: number = 0;
  statusFilter = '';
  leaveTypeFilter = '';

  stats = {
    pendingApprovals: 0,
    teamMembers: 0,
    onLeaveToday: 0,
    upcomingLeaves: 0
  };

  constructor(
    private http: HttpClient, 
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.managerId = this.getManagerId();
    this.loadDashboardData();
  }

  private getManagerId(): number {
    const userEmail = this.authService.getCurrentUserEmail();
    console.log('DEBUG: Current user email:', userEmail);
    const managerEmailToId: { [key: string]: number } = {
      'michael.thompson@nexustech.com': 4,
      'sarah.wilson@nexustech.com': 5
    };
    const managerId = managerEmailToId[userEmail] || 4;
    console.log('DEBUG: Mapped manager ID:', managerId);
    return managerId;
  }

  loadDashboardData() {
    this.loadDashboardStats();
    this.loadPendingRequests();
    this.loadTeamLeavesToday();
    this.loadLeaveTypes();
  }

  loadDashboardStats() {
    console.log('DEBUG: Loading dashboard stats for manager ID:', this.managerId);
    this.http.get<any>(`http://localhost:8080/api/manager/dashboard/stats?managerId=${this.managerId}`)
      .subscribe({
        next: (data) => {
          console.log('DEBUG: Dashboard stats received:', data);
          this.stats = { ...this.stats, ...data };
          this.cdr.detectChanges();
        },
        error: (error) => console.error('Error loading dashboard stats:', error)
      });
  }

  loadPendingRequests() {
    console.log('DEBUG: Loading requests for manager ID:', this.managerId);
    this.http.get<any[]>(`http://localhost:8080/api/manager/team/leaves?managerId=${this.managerId}`)
      .subscribe({
        next: (requests) => {
          console.log('DEBUG: Requests received:', requests);
          console.log('DEBUG: Requests length:', requests?.length);
          this.pendingRequests = requests || [];
          console.log('DEBUG: pendingRequests after assignment:', this.pendingRequests);
          this.stats.pendingApprovals = this.pendingRequests.filter(r => r.status === 'PENDING').length;
          console.log('DEBUG: Pending approvals count:', this.stats.pendingApprovals);
          this.applyFilters();
          console.log('DEBUG: filteredRequests after applyFilters:', this.filteredRequests);
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error loading requests:', error);
          this.pendingRequests = [];
          this.filteredRequests = [];
        }
      });
  }

  applyFilters() {
    console.log('DEBUG: Applying filters - statusFilter:', this.statusFilter, 'leaveTypeFilter:', this.leaveTypeFilter);
    console.log('DEBUG: pendingRequests before filtering:', this.pendingRequests);
    this.filteredRequests = this.pendingRequests.filter(request => {
      const statusMatch = !this.statusFilter || request.status === this.statusFilter;
      const typeMatch = !this.leaveTypeFilter || request.leaveType === this.leaveTypeFilter;
      console.log('DEBUG: Request', request.id, 'statusMatch:', statusMatch, 'typeMatch:', typeMatch);
      return statusMatch && typeMatch;
    });
    console.log('DEBUG: filteredRequests after filtering:', this.filteredRequests);
  }

  loadTeamLeavesToday() {
    this.http.get<any[]>(`http://localhost:8080/api/manager/team/leaves/today?managerId=${this.managerId}`)
      .subscribe({
        next: (leaves) => {
          this.teamLeavesToday = leaves;
          this.cdr.detectChanges();
        },
        error: (error) => console.error('Error loading team leaves today:', error)
      });
  }

  loadLeaveTypes() {
    this.http.get<any[]>('http://localhost:8080/api/manager/leave-types')
      .subscribe({
        next: (types) => {
          this.leaveTypes = types;
          this.cdr.detectChanges();
        },
        error: (error) => console.error('Error loading leave types:', error)
      });
  }

  viewRequestDetails(request: any) {
    this.selectedRequest = request;
    this.showDetailsModal = true;
  }

  closeDetailsModal() {
    this.showDetailsModal = false;
    this.selectedRequest = null;
  }

  quickApprove(requestId: number) {
    console.log('DEBUG: Approving request ID:', requestId);
    this.http.post(`http://localhost:8080/api/manager/leaves/${requestId}/approve`, {}, { responseType: 'text' })
      .subscribe({
        next: (response) => {
          console.log('DEBUG: Approve response:', response);
          alert('Leave request approved successfully!');
          this.loadDashboardData();
        },
        error: (error) => {
          console.error('Error approving request:', error);
          alert('Failed to approve leave request. Please try again.');
        }
      });
  }

  openRejectModal(request: any) {
    this.selectedRequest = request;
    this.rejectComments = '';
    this.showRejectModal = true;
  }

  closeRejectModal() {
    this.showRejectModal = false;
    this.selectedRequest = null;
    this.rejectComments = '';
  }

  confirmReject() {
    if (!this.rejectComments.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }

    console.log('DEBUG: Rejecting request ID:', this.selectedRequest.id, 'with comments:', this.rejectComments);
    this.http.post(`http://localhost:8080/api/manager/leaves/${this.selectedRequest.id}/reject`, 
      { comments: this.rejectComments }, { responseType: 'text' })
      .subscribe({
        next: (response) => {
          console.log('DEBUG: Reject response:', response);
          alert('Leave request rejected successfully!');
          this.loadDashboardData();
          this.closeRejectModal();
        },
        error: (error) => {
          console.error('Error rejecting request:', error);
          alert('Failed to reject leave request. Please try again.');
        }
      });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'APPROVED': return 'bg-green-100 text-green-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  getLeaveTypeClass(leaveType: string): string {
    switch (leaveType) {
      case 'Annual Leave': return 'bg-blue-100 text-blue-800';
      case 'Sick Leave': return 'bg-red-100 text-red-800';
      case 'Personal Leave': return 'bg-orange-100 text-orange-800';
      case 'Maternity Leave': return 'bg-pink-100 text-pink-800';
      case 'Paternity Leave': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }
}