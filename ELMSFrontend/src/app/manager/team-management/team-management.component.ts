import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-team-management',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-2xl font-bold text-gray-900 mb-2">Team Management</h2>
        <p class="text-gray-600">View team member profiles and leave history</p>
      </div>

      <!-- Team Members Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div *ngFor="let member of teamMembers" class="bg-white shadow rounded-lg overflow-hidden">
          <div class="p-6">
            <div class="flex items-center">
              <div class="h-16 w-16 bg-blue-500 rounded-full flex items-center justify-center">
                <span class="text-xl font-bold text-white">{{ member.name.charAt(0) }}</span>
              </div>
              <div class="ml-4">
                <h3 class="text-lg font-medium text-gray-900">{{ member.name }}</h3>
                <p class="text-sm text-gray-500">{{ member.email }}</p>
                <p class="text-sm text-gray-500">{{ member.department }}</p>
              </div>
            </div>
            
            <div class="mt-4 grid grid-cols-2 gap-4">
              <div class="text-center">
                <div class="text-lg font-bold text-blue-600">{{ member.remainingLeaves }}</div>
                <div class="text-xs text-gray-500">Remaining</div>
              </div>
              <div class="text-center">
                <div class="text-lg font-bold text-gray-600">{{ member.totalLeaves }}</div>
                <div class="text-xs text-gray-500">Total</div>
              </div>
            </div>
            
            <div class="mt-4 flex space-x-2">
              <button (click)="viewProfile(member)" 
                      class="flex-1 px-3 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700">
                View Profile
              </button>
              <button (click)="viewLeaveHistory(member)" 
                      class="flex-1 px-3 py-2 bg-gray-600 text-white text-sm rounded-md hover:bg-gray-700">
                Leave History
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Profile Modal -->
    <div *ngIf="showProfileModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div class="relative top-20 mx-auto p-5 border w-2/3 max-w-2xl shadow-lg rounded-md bg-white">
        <div class="mt-3" *ngIf="selectedMember">
          <h3 class="text-lg font-medium text-gray-900 mb-4">{{ selectedMember.name }} - Profile</h3>
          <div class="grid grid-cols-2 gap-6">
            <div>
              <h4 class="font-medium text-gray-900 mb-3">Personal Information</h4>
              <div class="space-y-2 text-sm">
                <div><span class="font-medium">Name:</span> {{ selectedMember.name }}</div>
                <div><span class="font-medium">Email:</span> {{ selectedMember.email }}</div>
                <div><span class="font-medium">Department:</span> {{ selectedMember.department }}</div>
                <div><span class="font-medium">Status:</span> 
                  <span [ngClass]="selectedMember.status === 'ACTIVE' ? 'text-green-600' : 'text-red-600'">
                    {{ selectedMember.status }}
                  </span>
                </div>
              </div>
            </div>
            <div>
              <h4 class="font-medium text-gray-900 mb-3">Leave Balance</h4>
              <div class="space-y-2 text-sm">
                <div><span class="font-medium">Total Leave Days:</span> {{ selectedMember.totalLeaves }}</div>
                <div><span class="font-medium">Remaining Days:</span> {{ selectedMember.remainingLeaves }}</div>
                <div><span class="font-medium">Used Days:</span> {{ selectedMember.totalLeaves - selectedMember.remainingLeaves }}</div>
                <div class="mt-3">
                  <div class="w-full bg-gray-200 rounded-full h-2">
                    <div class="bg-blue-600 h-2 rounded-full" 
                         [style.width.%]="(selectedMember.remainingLeaves / selectedMember.totalLeaves) * 100"></div>
                  </div>
                  <div class="text-xs text-gray-500 mt-1">
                    {{ ((selectedMember.remainingLeaves / selectedMember.totalLeaves) * 100) | number:'1.0-0' }}% remaining
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="flex justify-end mt-6">
            <button (click)="closeProfileModal()" class="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400">Close</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Leave History Modal -->
    <div *ngIf="showHistoryModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div class="relative top-10 mx-auto p-5 border w-5/6 max-w-6xl shadow-lg rounded-md bg-white">
        <div class="mt-3" *ngIf="selectedMember">
          <h3 class="text-lg font-medium text-gray-900 mb-4">{{ selectedMember.name }} - Leave History</h3>
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Leave Type</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Start Date</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">End Date</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Days</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applied On</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                <tr *ngFor="let leave of memberLeaveHistory" class="hover:bg-gray-50">
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                          [ngClass]="getLeaveTypeClass(leave.leaveType)">
                      {{ leave.leaveType }}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ leave.startDate | date:'MMM dd, yyyy' }}</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ leave.endDate | date:'MMM dd, yyyy' }}</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">{{ leave.totalDays }}</td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                          [ngClass]="getStatusClass(leave.status)">
                      {{ leave.status }}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ leave.appliedOn | date:'MMM dd, yyyy' }}</td>
                  <td class="px-6 py-4 text-sm text-gray-500 max-w-xs truncate" [title]="leave.reason">{{ leave.reason || 'No reason provided' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="flex justify-end mt-6">
            <button (click)="closeHistoryModal()" class="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400">Close</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class TeamManagementComponent implements OnInit {
  teamMembers: any[] = [];
  selectedMember: any = null;
  memberLeaveHistory: any[] = [];
  showProfileModal = false;
  showHistoryModal = false;
  managerId: number = 0;

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.managerId = this.getManagerId();
    this.loadTeamMembers();
  }

  private getManagerId(): number {
    const userEmail = this.authService.getCurrentUserEmail();
    const managerEmailToId: { [key: string]: number } = {
      'alice.manager@nexustech.com': 4,
      'bob.lead@nexustech.com': 5
    };
    return managerEmailToId[userEmail] || 4;
  }

  loadTeamMembers() {
    this.http.get<any[]>(`http://localhost:8080/api/manager/team/members?managerId=${this.managerId}`)
      .subscribe({
        next: (members) => {
          this.teamMembers = members;
          this.cdr.detectChanges();
        },
        error: (error) => console.error('Error loading team members:', error)
      });
  }

  viewProfile(member: any) {
    this.selectedMember = member;
    this.showProfileModal = true;
  }

  closeProfileModal() {
    this.showProfileModal = false;
    this.selectedMember = null;
  }

  viewLeaveHistory(member: any) {
    this.selectedMember = member;
    this.loadMemberLeaveHistory(member.id);
    this.showHistoryModal = true;
  }

  loadMemberLeaveHistory(employeeId: number) {
    this.http.get<any[]>(`http://localhost:8080/api/manager/team/member/${employeeId}/leaves`)
      .subscribe({
        next: (history) => {
          this.memberLeaveHistory = history;
          this.cdr.detectChanges();
        },
        error: (error) => console.error('Error loading member leave history:', error)
      });
  }

  closeHistoryModal() {
    this.showHistoryModal = false;
    this.selectedMember = null;
    this.memberLeaveHistory = [];
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'APPROVED': return 'bg-green-100 text-green-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
      case 'CANCELLED': return 'bg-gray-100 text-gray-800';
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