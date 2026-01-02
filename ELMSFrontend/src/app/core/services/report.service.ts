import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private apiUrl = 'http://localhost:8080/api/admin';

  constructor(private http: HttpClient) {}

  getMonthlyReport(month: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/reports/monthly/${month}`);
  }

  getEmployeeReport(employeeId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/reports/employee/${employeeId}`);
  }

  getSummaryReport(): Observable<any> {
    return this.http.get(`${this.apiUrl}/reports/summary`);
  }
}