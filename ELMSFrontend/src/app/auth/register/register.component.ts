import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common'; 

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, CommonModule], 
  templateUrl: './register.component.html'
})
export class RegisterComponent {

  fullName = '';
  email = '';
  password = '';
  confirmPassword = '';
  termsAccepted = false;
  showPasswordRules = false;

  constructor(private router: Router) {}

  register(form: any) {
  if (form.invalid) {
    return; // stop submission
  }

  console.log(
    this.fullName,
    this.email,
    this.password,
    this.confirmPassword,
    this.termsAccepted
  );

  this.router.navigate(['/login']);
}


  goToLogin() {
    this.router.navigate(['/login']);
  }
}
