import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  fullName = '';
  email = '';
  password = '';
  confirmPassword = '';
  termsAccepted = false;

  constructor(private router: Router) {}

  register(form: any) {
    if (form.valid && this.password === this.confirmPassword) {
      // Call your backend service here
      console.log('Register:', { fullName: this.fullName, email: this.email });
      this.router.navigate(['/login']);
    }
  }
}
