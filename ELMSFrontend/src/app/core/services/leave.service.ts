import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';

@Injectable({ providedIn: 'root' })
export class LeaveService {
  private readonly apiUrl = `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.leaves}`;

  constructor(private http: HttpClient) {}

  // POST /api/leaves/apply
  applyLeave(leaveData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/apply`, leaveData);
  }

  // GET /api/leaves/my-leaves
  getMyLeaves(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/my-leaves`);
  }

  // GET /api/leaves/pending  
  getPendingLeaves(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/pending`);
  }

  // GET /api/leave-types
  getLeaveTypes(): Observable<any[]> {
    return this.http.get<any[]>(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.leaveTypes}`);
  }
}
