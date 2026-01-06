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
  isLoading = false;
  message = '';
  isSuccess = false;

  constructor(private router: Router) {}

  sendResetLink() {
    if (this.email) {
      this.isLoading = true;
      this.message = 'Password reset link sent to your email!';
      this.isSuccess = true;
      
      setTimeout(() => {
        this.isLoading = false;
        this.router.navigate(['/login']);
      }, 2000);
    }
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
}
