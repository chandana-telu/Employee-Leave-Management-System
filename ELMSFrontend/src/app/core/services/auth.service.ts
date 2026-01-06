import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { API_CONFIG } from '../config/api.config';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.auth}`;
  private tokenSubject = new BehaviorSubject<string | null>(null);
  private currentUser: any = null;
  
  constructor(private http: HttpClient) {}

  login(credentials: {username: string, password: string}): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => {
        if (response.token) {
          this.tokenSubject.next(response.token);
          localStorage.setItem('token', response.token);
          this.currentUser = response;
          localStorage.setItem('currentUser', JSON.stringify(response));
        }
      })
    );
  }

  // POST /api/auth/register
  register(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, userData);
  }

  logout(): void {
    this.tokenSubject.next(null);
    this.currentUser = null;
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
  }

  getToken(): string | null {
    return this.tokenSubject.value || localStorage.getItem('token');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getCurrentUserEmail(): string {
    if (this.currentUser) {
      return this.currentUser.email || this.currentUser.username;
    }
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      return user.email || user.username;
    }
    return '';
  }

  getCurrentUser(): any {
    if (this.currentUser) {
      return this.currentUser;
    }
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      return JSON.parse(storedUser);
    }
    return null;
  }
}