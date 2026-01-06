import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-leave-approvals',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-2xl font-bold text-gray-900 mb-2">Leave Approvals</h2>
        <p class="text-gray-600">Review and manage leave requests from your team members</p>
      </div>

      <!-- Filters -->
      <div class="bg-white shadow rounded-lg p-6">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Status Filter</label>
            <select [(ngModel)]="statusFilter" (ngModelChange)="applyFilters()" 
                    class="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500">
              <option value="">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Leave Type</label>
            <select [(ngModel)]="leaveTypeFilter" (ngModelChange)="applyFilters()" 
                    class="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500">
              <option value="">All Types</option>
              <option value="Annual Leave">Annual Leave</option>
              <option value="Sick Leave">Sick Leave</option>
              <option value="Personal Leave">Personal Leave</option>
              <option value="Maternity Leave">Maternity Leave</option>
              <option value="Paternity Leave">Paternity Leave</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Employee</label>
            <select [(ngModel)]="employeeFilter" (ngModelChange)="applyFilters()" 
                    class="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500">
              <option value="">All Employees</option>
              <option *ngFor="let emp of uniqueEmployees" [value]="emp">{{ emp }}</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Leave Requests Table -->
      <div class="bg-white shadow rounded-lg overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-200">
          <h3 class="text-lg font-medium text-gray-900">Leave Requests ({{ filteredRequests.length }})</h3>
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
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applied</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Overlap</th>
                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr *ngFor="let request of filteredRequests" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center">
                    <div class="h-10 w-10 bg-blue-500 rounded-full flex items-center justify-center">
                      <span class="text-sm font-medium text-white">{{ request.employeeName.charAt(0) }}</span>
                    </div>
                    <div class="ml-4">
                      <div class="text-sm font-medium text-gray-900">{{ request.employeeName }}</div>
                      <div class="text-sm text-gray-500">ID: {{ request.employeeId }}</div>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                        [ngClass]="getLeaveTypeClass(request.leaveType)">
                    {{ request.leaveType }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  <div>{{ request.startDate | date:'MMM dd, yyyy' }}</div>
                  <div class="text-gray-500">to {{ request.endDate | date:'MMM dd, yyyy' }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">{{ request.totalDays }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ request.remainingBalance }} days</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                        [ngClass]="getStatusClass(request.status)">
                    {{ request.status }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ request.appliedOn | date:'MMM dd' }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span *ngIf="request.hasOverlap" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    ⚠️ {{ request.overlappingCount }}
                  </span>
                  <span *ngIf="!request.hasOverlap" class="text-sm text-green-600">✓ Clear</span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div class="flex justify-end space-x-2">
                    <button *ngIf="request.status === 'PENDING'" 
                            (click)="viewDetails(request)"
                            class="text-blue-600 hover:text-blue-900">View</button>
                    <button *ngIf="request.status === 'PENDING'" 
                            (click)="approve(request.id)"
                            class="text-green-600 hover:text-green-900">Approve</button>
                    <button *ngIf="request.status === 'PENDING'" 
                            (click)="openRejectModal(request)"
                            class="text-red-600 hover:text-red-900">Reject</button>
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
                    (click)="approve(selectedRequest.id); closeDetailsModal()" 
                    class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">Approve</button>
            <button *ngIf="selectedRequest?.status === 'PENDING'" 
                    (click)="openRejectModal(selectedRequest); closeDetailsModal()" 
                    class="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">Reject</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Reject Modal -->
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
export class LeaveApprovalsComponent implements OnInit {
  statusFilter = 'PENDING';
  leaveTypeFilter = '';
  employeeFilter = '';
  requests: any[] = [];
  filteredRequests: any[] = [];
  uniqueEmployees: string[] = [];
  showDetailsModal = false;
  showRejectModal = false;
  selectedRequest: any = null;
  rejectComments = '';
  managerId: number = 0;

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.managerId = this.getManagerId();
    this.loadRequests();
  }

  private getManagerId(): number {
    const userEmail = this.authService.getCurrentUserEmail();
    const managerEmailToId: { [key: string]: number } = {
      'alice.manager@nexustech.com': 4,
      'bob.lead@nexustech.com': 5
    };
    return managerEmailToId[userEmail] || 4;
  }

  loadRequests() {
    this.http.get<any[]>(`http://localhost:8080/api/manager/team/leaves/pending?managerId=${this.managerId}`)
      .subscribe({
        next: (requests) => {
          this.requests = requests;
          this.uniqueEmployees = [...new Set(requests.map(r => r.employeeName))];
          this.applyFilters();
          this.cdr.detectChanges();
        },
        error: (error) => console.error('Error loading requests:', error)
      });
  }

  applyFilters() {
    this.filteredRequests = this.requests.filter(request => {
      const statusMatch = !this.statusFilter || request.status === this.statusFilter;
      const typeMatch = !this.leaveTypeFilter || request.leaveType === this.leaveTypeFilter;
      const employeeMatch = !this.employeeFilter || request.employeeName === this.employeeFilter;
      return statusMatch && typeMatch && employeeMatch;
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

  viewDetails(request: any) {
    this.selectedRequest = request;
    this.showDetailsModal = true;
  }

  closeDetailsModal() {
    this.showDetailsModal = false;
    this.selectedRequest = null;
  }

  approve(requestId: number) {
    this.http.post(`http://localhost:8080/api/manager/leaves/${requestId}/approve`, {})
      .subscribe({
        next: () => {
          this.loadRequests();
          console.log(`Request ${requestId} approved successfully`);
        },
        error: (error) => console.error('Error approving request:', error)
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

    this.http.post(`http://localhost:8080/api/manager/leaves/${this.selectedRequest.id}/reject`, 
      { comments: this.rejectComments })
      .subscribe({
        next: () => {
          this.loadRequests();
          this.closeRejectModal();
          console.log(`Request ${this.selectedRequest.id} rejected successfully`);
        },
        error: (error) => console.error('Error rejecting request:', error)
      });
  }
}