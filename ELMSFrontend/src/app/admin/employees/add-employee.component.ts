import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-add-employee',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './add-employee.component.html'
})
export class AddEmployeeComponent {}
