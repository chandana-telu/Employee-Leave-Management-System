import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule], // ✅ VERY IMPORTANT
  templateUrl: './reset-password.component.html'
})
export class ResetPasswordComponent {

  password = '';
  confirmPassword = '';
  showRules = false;

  constructor(private router: Router) {}

  resetPassword() {
    console.log(this.password, this.confirmPassword);
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
}
