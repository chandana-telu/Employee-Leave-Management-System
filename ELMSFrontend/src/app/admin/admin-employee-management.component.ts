import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin-employee-management',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="space-y-6">
      <div class="flex justify-between items-center">
        <h1 class="text-2xl font-bold text-gray-900">Employee Management</h1>
        <button (click)="showAddModal = true" 
                class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium">
          Add Employee
        </button>
      </div>

      <!-- Employee Table -->
      <div class="bg-white shadow rounded-lg overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                  <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                  <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Manager</th>
                  <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                <tr *ngFor="let employee of employees" class="hover:bg-gray-50">
                  <td class="px-4 py-3 whitespace-nowrap">
                    <div class="flex items-center">
                      <div class="h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0">
                        <span class="text-xs font-medium text-gray-700">{{ employee.name?.charAt(0) }}</span>
                      </div>
                      <div class="ml-3">
                        <div class="text-sm font-medium text-gray-900">{{ employee.name }}</div>
                      </div>
                    </div>
                  </td>
                  <td class="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{{ employee.email }}</td>
                  <td class="px-4 py-3 whitespace-nowrap">
                    <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
                          [ngClass]="getRoleClass(employee.role)">
                      {{ employee.role }}
                    </span>
                  </td>
                  <td class="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{{ employee.department }}</td>
                  <td class="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{{ employee.managerName || 'N/A' }}</td>
                  <td class="px-4 py-3 whitespace-nowrap">
                    <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
                          [ngClass]="employee.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'">
                      {{ employee.status }}
                    </span>
                  </td>
                  <td class="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                    <button (click)="editEmployee(employee)" class="text-indigo-600 hover:text-indigo-900 mr-2">Edit</button>
                    <button (click)="toggleStatus(employee)" 
                            class="text-yellow-600 hover:text-yellow-900 mr-2">
                      {{ employee.status === 'ACTIVE' ? 'Deactivate' : 'Activate' }}
                    </button>
                    <button (click)="deleteEmployee(employee.id)" class="text-red-600 hover:text-red-900">Delete</button>
                  </td>
                </tr>
              </tbody>
            </table>
        </div>
      </div>
    </div>

    <!-- Add/Edit Employee Modal -->
    <div *ngIf="showAddModal || showEditModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div class="mt-3">
          <h3 class="text-lg font-medium text-gray-900 mb-4">{{ showAddModal ? 'Add Employee' : 'Edit Employee' }}</h3>
          <form [formGroup]="employeeForm" (ngSubmit)="saveEmployee()">
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700">Name</label>
                <input type="text" formControlName="name" class="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2">
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700">Email</label>
                <input type="email" formControlName="email" class="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2">
              </div>
              <div *ngIf="showAddModal">
                <label class="block text-sm font-medium text-gray-700">Password</label>
                <input type="password" formControlName="password" class="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2">
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700">Role</label>
                <select formControlName="role" class="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2">
                  <option value="">Select Role</option>
                  <option value="ADMIN">Admin</option>
                  <option value="MANAGER">Manager</option>
                  <option value="EMPLOYEE">Employee</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700">Department</label>
                <select formControlName="department" class="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2">
                  <option value="">Select Department</option>
                  <option *ngFor="let dept of departments" [value]="dept">{{ dept }}</option>
                </select>
              </div>
              <div *ngIf="employeeForm.get('role')?.value === 'EMPLOYEE'">
                <label class="block text-sm font-medium text-gray-700">Manager</label>
                <select formControlName="managerId" class="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2">
                  <option value="">Select Manager</option>
                  <option *ngFor="let manager of managers" [value]="manager.id">{{ manager.name }}</option>
                </select>
              </div>
            </div>
            <div class="flex justify-end space-x-3 mt-6">
              <button type="button" (click)="closeModal()" 
                      class="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300">
                Cancel
              </button>
              <button type="submit" [disabled]="employeeForm.invalid"
                      class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50">
                {{ showAddModal ? 'Add' : 'Update' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `
})
export class AdminEmployeeManagementComponent implements OnInit {
  employees: any[] = [];
  managers: any[] = [];
  departments = ['IT', 'Engineering', 'Marketing', 'HR', 'Finance', 'Operations'];
  
  showAddModal = false;
  showEditModal = false;
  employeeForm: FormGroup;
  editingEmployee: any = null;

  constructor(private http: HttpClient, private fb: FormBuilder, private cdr: ChangeDetectorRef) {
    this.employeeForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      role: ['', Validators.required],
      department: ['', Validators.required],
      managerId: [null]
    });
  }

  ngOnInit() {
    console.log('Employee management initializing...');
    this.loadEmployees();
    this.loadManagers();
  }

  loadEmployees() {
    console.log('Loading employees...');
    this.http.get<any[]>('http://localhost:8080/api/admin/employees').subscribe({
      next: (data) => {
        console.log('Employees loaded:', data);
        this.employees = [...data];
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading employees:', error);
        this.employees = [];
        this.cdr.detectChanges();
      }
    });
  }

  loadManagers() {
    console.log('Loading managers...');
    this.http.get<any[]>('http://localhost:8080/api/admin/managers').subscribe({
      next: (data) => {
        console.log('Managers loaded:', data);
        this.managers = [...data];
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading managers:', error);
        this.managers = [];
        this.cdr.detectChanges();
      }
    });
  }

  getRoleClass(role: string): string {
    switch (role) {
      case 'ADMIN': return 'bg-purple-100 text-purple-800';
      case 'MANAGER': return 'bg-blue-100 text-blue-800';
      case 'EMPLOYEE': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  editEmployee(employee: any) {
    this.editingEmployee = employee;
    this.employeeForm.patchValue({
      name: employee.name,
      email: employee.email,
      role: employee.role,
      department: employee.department,
      managerId: employee.managerId
    });
    // Remove password requirement for edit
    this.employeeForm.get('password')?.clearValidators();
    this.employeeForm.get('password')?.updateValueAndValidity();
    this.showEditModal = true;
  }

  saveEmployee() {
    if (this.employeeForm.valid) {
      const formData = this.employeeForm.value;
      console.log('Submitting employee data:', formData);
      
      if (this.showAddModal) {
        this.http.post('http://localhost:8080/api/admin/employees', formData).subscribe({
          next: () => {
            this.loadEmployees();
            this.closeModal();
          },
          error: (error) => {
            console.error('Error adding employee:', error);
            if (error.error && error.error.error) {
              alert('Error: ' + error.error.error);
            } else {
              alert('Error adding employee. Please check console for details.');
            }
          }
        });
      } else {
        this.http.put(`http://localhost:8080/api/admin/employees/${this.editingEmployee.id}`, formData).subscribe({
          next: () => {
            this.loadEmployees();
            this.closeModal();
          },
          error: (error) => console.error('Error updating employee:', error)
        });
      }
    }
  }

  toggleStatus(employee: any) {
    const newStatus = employee.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    this.http.put(`http://localhost:8080/api/admin/employees/${employee.id}/status`, { status: newStatus }).subscribe({
      next: () => this.loadEmployees(),
      error: (error) => console.error('Error updating status:', error)
    });
  }

  deleteEmployee(id: number) {
    if (confirm('Are you sure you want to delete this employee?')) {
      this.http.delete(`http://localhost:8080/api/admin/employees/${id}`).subscribe({
        next: () => this.loadEmployees(),
        error: (error) => console.error('Error deleting employee:', error)
      });
    }
  }

  closeModal() {
    this.showAddModal = false;
    this.showEditModal = false;
    this.editingEmployee = null;
    this.employeeForm.reset();
    // Restore password requirement
    this.employeeForm.get('password')?.setValidators(Validators.required);
    this.employeeForm.get('password')?.updateValueAndValidity();
  }
}