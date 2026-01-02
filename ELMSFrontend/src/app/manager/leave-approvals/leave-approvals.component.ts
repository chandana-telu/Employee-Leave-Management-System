import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-leave-approvals',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="approvals">
      <h2>Leave Approvals</h2>
      <div class="filters">
        <select [(ngModel)]="statusFilter">
          <option value="">All Status</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>
      <div class="requests-table">
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Leave Type</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Days</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let request of filteredRequests">
              <td>{{request.employeeName}}</td>
              <td>{{request.leaveType}}</td>
              <td>{{request.startDate}}</td>
              <td>{{request.endDate}}</td>
              <td>{{request.days}}</td>
              <td>
                <span [class]="'status-' + request.status.toLowerCase()">
                  {{request.status}}
                </span>
              </td>
              <td>
                <button *ngIf="request.status === 'PENDING'" 
                        class="approve" (click)="approve(request.id)">Approve</button>
                <button *ngIf="request.status === 'PENDING'" 
                        class="reject" (click)="reject(request.id)">Reject</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .approvals { padding: 20px; }
    .filters { margin-bottom: 20px; }
    select { padding: 8px; border: 1px solid #ddd; border-radius: 4px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
    th { background: #f8f9fa; font-weight: bold; }
    .status-pending { color: #ffc107; font-weight: bold; }
    .status-approved { color: #28a745; font-weight: bold; }
    .status-rejected { color: #dc3545; font-weight: bold; }
    .approve { background: #28a745; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; margin-right: 5px; }
    .reject { background: #dc3545; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; }
  `]
})
export class LeaveApprovalsComponent implements OnInit {
  statusFilter = '';
  requests = [
    { id: 1, employeeName: 'John Doe', leaveType: 'Annual Leave', startDate: '2024-01-15', endDate: '2024-01-17', days: 3, status: 'PENDING' },
    { id: 2, employeeName: 'Jane Smith', leaveType: 'Sick Leave', startDate: '2024-01-20', endDate: '2024-01-21', days: 2, status: 'APPROVED' },
    { id: 3, employeeName: 'Bob Johnson', leaveType: 'Personal Leave', startDate: '2024-01-25', endDate: '2024-01-25', days: 1, status: 'REJECTED' }
  ];

  get filteredRequests() {
    return this.statusFilter ? 
      this.requests.filter(r => r.status === this.statusFilter) : 
      this.requests;
  }

  ngOnInit() {}

  approve(requestId: number) {
    const request = this.requests.find(r => r.id === requestId);
    if (request) {
      request.status = 'APPROVED';
    }
  }

  reject(requestId: number) {
    const request = this.requests.find(r => r.id === requestId);
    if (request) {
      request.status = 'REJECTED';
    }
  }
}