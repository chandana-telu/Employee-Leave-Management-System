import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-employees',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-employees.component.html',
})
export class AdminEmployeesComponent {
  employees = [
    {
      name: 'John Doe',
      employeeId: 'EMP-001',
      department: 'Engineering',
      status: 'Active',
    },
    {
      name: 'Jane Smith',
      employeeId: 'EMP-024',
      department: 'Marketing',
      status: 'On Leave',
    },
    {
      name: 'Peter Jones',
      employeeId: 'EMP-045',
      department: 'HR',
      status: 'Active',
    },
    {
      name: 'Mary Johnson',
      employeeId: 'EMP-102',
      department: 'Sales',
      status: 'Inactive',
    },
  ];
}
