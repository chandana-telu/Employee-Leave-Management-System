import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApprovalService {
  private apiUrl = 'http://localhost:8080/api/approvals';

  constructor(private http: HttpClient) {}

  getPendingApprovals(): Observable<any> {
    return this.http.get(`${this.apiUrl}/pending`);
  }

  approveLeave(requestId: number, dto: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/process`, { requestId, ...dto });
  }

  rejectLeave(requestId: number, dto: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/process`, { requestId, ...dto });
  }
}