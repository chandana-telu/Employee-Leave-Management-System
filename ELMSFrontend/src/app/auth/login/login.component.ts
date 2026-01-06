import { Component, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class LoginComponent {
  loginData = { email: '', password: '' };
  isLoading = false;
  errorMessage = '';

  constructor(private router: Router, private http: HttpClient) {}

  onLogin(form: any) {
    if (form.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      
      console.log('Sending login data:', this.loginData);
      
      this.http.post<any>('http://localhost:8080/api/auth/login', this.loginData, {
        headers: {
          'Content-Type': 'application/json'
        }
      })
        .subscribe({
          next: (response) => {
            console.log('Login response:', response);
            const role = response.role;
            const token = response.token;
            const name = response.name;
            
            console.log('Storing name:', name);
            
            // Store token for future requests
            localStorage.setItem('token', token);
            localStorage.setItem('role', role);
            localStorage.setItem('email', response.email);
            localStorage.setItem('name', name);
            
            if (role === 'ADMIN') {
              this.router.navigate(['/admin/dashboard']);
            } else if (role === 'MANAGER') {
              this.router.navigate(['/manager/dashboard']);
            } else {
              this.router.navigate(['/employee/dashboard']);
            }
            this.isLoading = false;
          },
          error: (error) => {
            console.error('Login error:', error);
            this.errorMessage = error.error?.error || 'Login failed';
            this.isLoading = false;
          }
        });
    }
  }
}
