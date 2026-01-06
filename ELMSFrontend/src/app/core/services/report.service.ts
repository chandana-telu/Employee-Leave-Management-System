import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private apiUrl = `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.reports}`;

  constructor(private http: HttpClient) {}

  // GET /api/admin/reports/leave-summary
  getLeaveSummary(): Observable<any> {
    return this.http.get(`${this.apiUrl}/leave-summary`);
  }

  // GET /api/admin/reports/leave-summary?year=2026
  getLeaveSummaryByYear(year: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/leave-summary?year=${year}`);
  }

  // GET /api/admin/reports/approval-stats
  getApprovalStats(): Observable<any> {
    return this.http.get(`${this.apiUrl}/approval-stats`);
  }

  // GET /api/admin/reports/employee-leaves/{employeeId}
  getEmployeeLeaveReport(employeeId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/employee-leaves/${employeeId}`);
  }

  // GET /api/admin/reports/export?year=2026&type=pdf
  exportReport(year: number, type: 'pdf' | 'excel'): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/export?year=${year}&type=${type}`, {
      responseType: 'blob',
    }) as Observable<Blob>;
  }
}
