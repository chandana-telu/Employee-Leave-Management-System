import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-manage-leaves',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      <h2 class="text-2xl font-bold text-gray-900">Cancel/Modify Leave</h2>
      
      <div class="bg-white shadow rounded-lg overflow-hidden">
        <div class="px-6 py-4 border-b">
          <h3 class="text-lg font-medium">Pending Leave Requests</h3>
        </div>
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Leave Type</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dates</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Days</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr *ngFor="let leave of pendingLeaves">
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{getLeaveTypeName(leave.leaveTypeId)}}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{leave.startDate}} to {{leave.endDate}}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{leave.totalDays}}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                <button class="bg-blue-500 text-white px-3 py-1 rounded text-xs hover:bg-blue-600">
                  Modify
                </button>
                <button (click)="cancelLeave(leave.id)" class="bg-red-500 text-white px-3 py-1 rounded text-xs hover:bg-red-600">
                  Cancel
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class ManageLeavesComponent implements OnInit {
  pendingLeaves: any[] = [];

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadPendingLeaves();
  }

  loadPendingLeaves() {
    const userEmail = localStorage.getItem('email');
    let employeeId = 1;
    
    if (userEmail === 'john.doe@nexustech.com') employeeId = 6;
    else if (userEmail === 'jane.smith@nexustech.com') employeeId = 7;
    else if (userEmail === 'mike.johnson@nexustech.com') employeeId = 8;
    else if (userEmail === 'emily.davis@nexustech.com') employeeId = 9;
    else if (userEmail === 'robert.brown@nexustech.com') employeeId = 10;
    
    console.log('Loading pending leaves for employee ID:', employeeId);
    
    this.http.get<any[]>(`http://localhost:8080/api/leaves/employee/${employeeId}`)
      .subscribe({
        next: (leaves) => {
          console.log('All leaves response:', leaves);
          this.pendingLeaves = leaves.filter(leave => leave.status === 'PENDING');
          console.log('Filtered pending leaves:', this.pendingLeaves);
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error loading pending leaves:', error);
        }
      });
  }

  cancelLeave(leaveId: number) {
    this.http.put(`http://localhost:8080/api/leaves/cancel/${leaveId}`, {}, { responseType: 'text' })
      .subscribe({
        next: () => {
          this.loadPendingLeaves(); // Refresh the list
        },
        error: (error) => {
          console.error('Error cancelling leave:', error);
        }
      });
  }

  getLeaveTypeName(typeId: number): string {
    switch(typeId) {
      case 1: return 'Annual Leave';
      case 2: return 'Sick Leave';
      case 3: return 'Casual Leave';
      case 4: return 'Maternity Leave';
      case 5: return 'Paternity Leave';
      case 6: return 'Unpaid Leave';
      default: return 'Leave';
    }
  }
}