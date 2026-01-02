import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="reports">
      <h2>Reports</h2>
      <div class="report-controls">
        <select [(ngModel)]="selectedMonth">
          <option value="1">January</option>
          <option value="2">February</option>
          <option value="3">March</option>
          <option value="4">April</option>
          <option value="5">May</option>
          <option value="6">June</option>
          <option value="7">July</option>
          <option value="8">August</option>
          <option value="9">September</option>
          <option value="10">October</option>
          <option value="11">November</option>
          <option value="12">December</option>
        </select>
        <button (click)="loadMonthlyReport()">Generate Monthly Report</button>
      </div>
      <div class="report-data" *ngIf="reportData.length > 0">
        <table>
          <thead>
            <tr>
              <th>Leave Type</th>
              <th>Total Days</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let item of reportData">
              <td>{{item.leaveType}}</td>
              <td>{{item.totalDays}}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .reports { padding: 20px; }
    .report-controls { margin-bottom: 20px; display: flex; gap: 10px; align-items: center; }
    select, button { padding: 8px 12px; border: 1px solid #ddd; border-radius: 4px; }
    button { background: #007bff; color: white; border: none; cursor: pointer; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
    th { background: #f8f9fa; font-weight: bold; }
  `]
})
export class AdminReportsComponent implements OnInit {
  selectedMonth = '1';
  reportData: any[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit() {}

  loadMonthlyReport() {
    this.http.get(`http://localhost:8080/api/admin/reports/monthly/${parseInt(this.selectedMonth)}`).subscribe((data: any) => {
      this.reportData = data;
    });
  }
}