import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './forgot-password.component.html'
})
export class ForgotPasswordComponent {

  email = '';

  constructor(private router: Router) {}

  sendResetLink() {
    console.log('Reset link sent to:', this.email);

    // TEMP: simulate success
    alert('Reset link sent to your email');

    // Optional: navigate to reset-password page
    this.router.navigate(['/reset-password']);
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
}
