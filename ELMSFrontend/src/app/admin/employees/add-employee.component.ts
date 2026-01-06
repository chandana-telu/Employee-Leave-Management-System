import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-employee',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add-employee.component.html',
  styleUrls: ['./add-employee.component.css']
})
export class AddEmployeeComponent {
  employee = {
    fullName: '',
    empId: '',
    email: '',
    department: '',
    position: '',
    startDate: '',
    status: 'Active'
  };

  constructor(private router: Router) {}

  saveEmployee(form: any) {
    if (form.valid) {
      console.log('Saving employee:', this.employee);
      // Call your EmployeeService here
      this.router.navigate(['/admin/employees']);
    }
  }
}
