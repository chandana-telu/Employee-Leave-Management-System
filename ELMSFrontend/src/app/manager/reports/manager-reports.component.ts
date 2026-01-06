import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-manager-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-2xl font-bold text-gray-900 mb-2">Team Reports</h2>
        <p class="text-gray-600">Generate and export team leave reports</p>
      </div>

      <!-- Team Summary Report -->
      <div class="bg-white shadow rounded-lg p-6">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Team Leave Summary</h3>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div class="text-center">
            <div class="text-2xl font-bold text-blue-600">{{ teamSummary.totalTeamMembers }}</div>
            <div class="text-sm text-gray-500">Team Members</div>
          </div>
          <div class="text-center">
            <div class="text-2xl font-bold text-orange-600">{{ teamSummary.monthlyLeavesTaken }}</div>
            <div class="text-sm text-gray-500">Leaves Taken</div>
          </div>
          <div class="text-center">
            <div class="text-2xl font-bold text-red-600">{{ teamSummary.totalDaysThisMonth }}</div>
            <div class="text-sm text-gray-500">Total Days</div>
          </div>
          <div class="text-center">
            <div class="text-2xl font-bold text-green-600">{{ teamSummary.teamAvailability }}%</div>
            <div class="text-sm text-gray-500">Team Availability</div>
          </div>
        </div>
        <button (click)="exportSummary()" class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
          Export Summary
        </button>
      </div>

      <!-- Monthly Availability Report -->
      <div class="bg-white shadow rounded-lg p-6">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Monthly Team Availability</h3>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Days</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Leave Days</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Working Days</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Availability %</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr *ngFor="let member of availabilityData" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ member.name }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ member.totalDays }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ member.leaveDays }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ member.workingDays }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center">
                    <div class="w-16 bg-gray-200 rounded-full h-2 mr-2">
                      <div class="bg-green-600 h-2 rounded-full" [style.width.%]="member.availability"></div>
                    </div>
                    <span class="text-sm font-medium text-gray-900">{{ member.availability }}%</span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <button (click)="exportAvailability()" class="mt-4 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
          Export Availability Report
        </button>
      </div>

      <!-- Export Status -->
      <div *ngIf="exportStatus" class="bg-white shadow rounded-lg p-6">
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <svg class="h-5 w-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
            </svg>
          </div>
          <div class="ml-3">
            <p class="text-sm font-medium text-gray-900">{{ exportStatus }}</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class ManagerReportsComponent implements OnInit {
  managerId: number = 0;
  exportStatus = '';

  teamSummary = {
    totalTeamMembers: 0,
    monthlyLeavesTaken: 0,
    totalDaysThisMonth: 0,
    teamAvailability: 100
  };

  availabilityData: any[] = [];

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.managerId = this.getManagerId();
    this.loadTeamSummary();
    this.loadAvailabilityData();
  }

  private getManagerId(): number {
    const userEmail = this.authService.getCurrentUserEmail();
    const managerEmailToId: { [key: string]: number } = {
      'michael.thompson@nexustech.com': 4,
      'sarah.wilson@nexustech.com': 5
    };
    return managerEmailToId[userEmail] || 4;
  }

  loadTeamSummary() {
    this.http.get<any>(`http://localhost:8080/api/manager/reports/team-summary?managerId=${this.managerId}`)
      .subscribe({
        next: (data) => {
          this.teamSummary = data;
          this.cdr.detectChanges();
        },
        error: (error) => console.error('Error loading team summary:', error)
      });
  }

  loadAvailabilityData() {
    this.http.get<any[]>(`http://localhost:8080/api/manager/team/members?managerId=${this.managerId}`)
      .subscribe({
        next: (members) => {
          this.availabilityData = members.map(member => ({
            name: member.name,
            totalDays: 22,
            leaveDays: Math.max(0, member.totalLeaves - member.remainingLeaves),
            workingDays: 22 - Math.max(0, member.totalLeaves - member.remainingLeaves),
            availability: Math.round(((22 - Math.max(0, member.totalLeaves - member.remainingLeaves)) / 22) * 100)
          }));
          this.cdr.detectChanges();
        },
        error: (error) => console.error('Error loading availability data:', error)
      });
  }

  exportSummary() {
    const headers = ['Metric', 'Value'];
    const rows = [
      ['Total Team Members', this.teamSummary.totalTeamMembers.toString()],
      ['Monthly Leaves Taken', this.teamSummary.monthlyLeavesTaken.toString()],
      ['Total Days This Month', this.teamSummary.totalDaysThisMonth.toString()],
      ['Team Availability %', this.teamSummary.teamAvailability.toString()]
    ];
    const csvContent = this.arrayToCSV([headers, ...rows]);
    this.downloadCSV(csvContent, 'team-summary.csv');
    this.showExportStatus('Team summary exported successfully');
  }

  exportAvailability() {
    const headers = ['Employee', 'Total Days', 'Leave Days', 'Working Days', 'Availability %'];
    const rows = this.availabilityData.map(member => [
      member.name, member.totalDays.toString(), member.leaveDays.toString(),
      member.workingDays.toString(), member.availability.toString()
    ]);
    const csvContent = this.arrayToCSV([headers, ...rows]);
    this.downloadCSV(csvContent, 'team-availability.csv');
    this.showExportStatus('Team availability report exported successfully');
  }

  arrayToCSV(data: string[][]): string {
    return data.map(row => row.map(field => `"${field}"`).join(',')).join('\n');
  }

  downloadCSV(content: string, filename: string) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  showExportStatus(message: string) {
    this.exportStatus = message;
    setTimeout(() => this.exportStatus = '', 3000);
  }
}