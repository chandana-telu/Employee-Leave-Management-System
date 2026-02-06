import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin-reports',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      <div class="flex justify-between items-center">
        <h1 class="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
        <div class="flex space-x-3">
          <button (click)="exportToExcel()" 
                  class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium">
            Export to Excel
          </button>
          <button (click)="exportToPDF()" 
                  class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium">
            Export to PDF
          </button>
          <button (click)="editReports()" 
                  class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium">
            Edit Reports
          </button>
        </div>
      </div>

      <!-- Leave Request Summary -->
      <div class="bg-white shadow rounded-lg p-6">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Leave Request Summary</h3>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div class="bg-blue-50 p-4 rounded-lg">
            <div class="text-2xl font-bold text-blue-600">{{ summary.totalRequests }}</div>
            <div class="text-sm text-gray-600">Total Requests</div>
          </div>
          <div class="bg-green-50 p-4 rounded-lg">
            <div class="text-2xl font-bold text-green-600">{{ summary.approvedCount }}</div>
            <div class="text-sm text-gray-600">Approved</div>
          </div>
          <div class="bg-red-50 p-4 rounded-lg">
            <div class="text-2xl font-bold text-red-600">{{ summary.rejectedCount }}</div>
            <div class="text-sm text-gray-600">Rejected</div>
          </div>
          <div class="bg-yellow-50 p-4 rounded-lg">
            <div class="text-2xl font-bold text-yellow-600">{{ summary.pendingCount }}</div>
            <div class="text-sm text-gray-600">Pending</div>
          </div>
        </div>
      </div>

      <!-- Monthly Leave Trends -->
      <div class="bg-white shadow rounded-lg p-6">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Monthly Leave Trends</h3>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Month</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Leaves</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Approved</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rejected</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pending</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Approval Rate</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr *ngFor="let trend of monthlyTrends" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ trend.month }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ trend.totalLeaves }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-green-600">{{ trend.approved }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-red-600">{{ trend.rejected }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-yellow-600">{{ trend.pending }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ trend.approvalRate }}%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Department-wise Usage -->
      <div class="bg-white shadow rounded-lg p-6">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Department-wise Usage</h3>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employees</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Leaves</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Days/Employee</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Most Used Type</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Utilization Rate</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr *ngFor="let dept of departmentUsage" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ dept.department }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ dept.employeeCount }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ dept.totalLeaves }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ dept.avgDaysPerEmployee }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ dept.mostUsedType }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center">
                    <div class="w-16 bg-gray-200 rounded-full h-2 mr-2">
                      <div class="bg-blue-600 h-2 rounded-full" [style.width.%]="dept.utilizationRate"></div>
                    </div>
                    <span class="text-sm text-gray-500">{{ dept.utilizationRate }}%</span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class AdminReportsComponent implements OnInit {
  summary = {
    totalRequests: 0,
    approvedCount: 0,
    rejectedCount: 0,
    pendingCount: 0
  };
  
  monthlyTrends: any[] = [];
  departmentUsage: any[] = [];

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadReportsData();
  }

  loadReportsData() {
    this.http.get<any>('http://localhost:8080/api/admin/reports/summary').subscribe({
      next: (data) => {
        console.log('Summary data:', data);
        this.summary = data;
        this.cdr.detectChanges();
      },
      error: (error) => console.error('Error loading summary:', error)
    });

    this.http.get<any[]>('http://localhost:8080/api/admin/reports/monthly-trends').subscribe({
      next: (data) => {
        console.log('Monthly trends:', data);
        this.monthlyTrends = data;
        this.cdr.detectChanges();
      },
      error: (error) => console.error('Error loading trends:', error)
    });

    this.http.get<any[]>('http://localhost:8080/api/admin/reports/department-usage').subscribe({
      next: (data) => {
        console.log('Department usage:', data);
        this.departmentUsage = data;
        this.cdr.detectChanges();
      },
      error: (error) => console.error('Error loading department usage:', error)
    });
  }

  exportToExcel() {
    this.http.get('http://localhost:8080/api/admin/reports/export/excel', { responseType: 'blob' }).subscribe({
      next: (data) => {
        const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'leave-reports.xlsx';
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: (error) => console.error('Error exporting to Excel:', error)
    });
  }

  exportToPDF() {
    this.http.get('http://localhost:8080/api/admin/reports/export/pdf', { responseType: 'blob' }).subscribe({
      next: (data) => {
        const blob = new Blob([data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'leave-reports.pdf';
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: (error) => console.error('Error exporting to PDF:', error)
    });
  }

  editReports() {
    console.log('Edit reports functionality');
  }
}