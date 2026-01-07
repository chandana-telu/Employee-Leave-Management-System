import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-leave-history',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <div class="flex justify-between items-center">
        <h2 class="text-2xl font-bold text-gray-900">My Leave History</h2>
        <div class="flex space-x-2">
          <select class="border rounded px-3 py-2" [(ngModel)]="selectedLeaveType" (change)="filterByLeaveType()">
            <option value="">All Types</option>
            <option value="1">Annual Leave</option>
            <option value="2">Sick Leave</option>
            <option value="3">Casual Leave</option>
            <option value="4">Maternity Leave</option>
            <option value="5">Paternity Leave</option>
            <option value="6">Unpaid Leave</option>
          </select>
          <input type="date" class="border rounded px-3 py-2" [(ngModel)]="selectedDate" (change)="filterByDate()">
        </div>
      </div>
      
      <div class="bg-white shadow rounded-lg overflow-hidden">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Leave Type</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dates</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Days</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Applied On</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr *ngFor="let leave of leaveHistory">
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{getLeaveTypeName(leave.leaveTypeId)}}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{leave.startDate}} to {{leave.endDate}}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{leave.totalDays}}</td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 py-1 text-xs rounded-full" 
                      [class]="getStatusClass(leave.status)">
                  {{leave.status}}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{leave.appliedOn}}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class LeaveHistoryComponent implements OnInit {
  leaveHistory: any[] = [];
  allLeaveHistory: any[] = [];
  leaveTypes: any[] = [];
  selectedLeaveType = '';
  selectedDate = '';

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadLeaveTypes();
    this.loadLeaveHistory();
  }

  loadLeaveTypes() {
    this.http.get<any[]>('http://localhost:8080/api/leave-types').subscribe({
      next: (types) => {
        this.leaveTypes = types;
      },
      error: (error) => console.error('Error loading leave types:', error)
    });
  }

  loadLeaveHistory() {
    const userEmail = localStorage.getItem('email');
    let employeeId = 1;
    
    if (userEmail === 'john.doe@nexustech.com') employeeId = 6;
    else if (userEmail === 'jane.smith@nexustech.com') employeeId = 7;
    else if (userEmail === 'mike.johnson@nexustech.com') employeeId = 8;
    else if (userEmail === 'emily.davis@nexustech.com') employeeId = 9;
    else if (userEmail === 'robert.brown@nexustech.com') employeeId = 10;
    
    console.log('Loading history for employee ID:', employeeId);
    
    this.http.get<any[]>(`http://localhost:8080/api/leaves/employee/${employeeId}`)
      .subscribe({
        next: (history) => {
          console.log('Leave history response:', history);
          this.allLeaveHistory = history;
          this.leaveHistory = history;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error loading leave history:', error);
        }
      });
  }

  getLeaveTypeName(typeId: number): string {
    const leaveType = this.leaveTypes.find(t => t.id === typeId);
    return leaveType ? leaveType.name : 'Leave';
  }

  getStatusClass(status: string): string {
    switch(status.toLowerCase()) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  filterByLeaveType() {
    this.applyFilters();
  }

  filterByDate() {
    this.applyFilters();
  }

  applyFilters() {
    let filtered = this.allLeaveHistory;
    
    if (this.selectedLeaveType !== '') {
      filtered = filtered.filter(leave => 
        leave.leaveTypeId.toString() === this.selectedLeaveType
      );
    }
    
    if (this.selectedDate !== '') {
      filtered = filtered.filter(leave => 
        leave.startDate <= this.selectedDate && leave.endDate >= this.selectedDate
      );
    }
    
    this.leaveHistory = filtered;
  }
}