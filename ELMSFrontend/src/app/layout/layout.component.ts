import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.css']
})
export class LayoutComponent {
  constructor(private router: Router) {}

  get userRole(): string {
    return localStorage.getItem('role') || '';
  }

  get userName(): string {
    return localStorage.getItem('name') || 'User';
  }

  getDashboardRoute(): string {
    const role = this.userRole;
    switch(role) {
      case 'ADMIN': return '/admin/dashboard';
      case 'MANAGER': return '/manager/dashboard';
      case 'EMPLOYEE': return '/employee/dashboard';
      default: return '/admin/dashboard';
    }
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('email');
    localStorage.removeItem('name');
    this.router.navigate(['/login']);
  }
}
