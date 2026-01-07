import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin-leave-type-management',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="space-y-6">
      <div class="flex justify-between items-center">
        <h1 class="text-2xl font-bold text-gray-900">Leave Type Management</h1>
        <button (click)="showCreateModal = true" 
                class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium">
          Create Leave Type
        </button>
      </div>

      <!-- Leave Types Table -->
      <div class="bg-white shadow rounded-lg overflow-hidden">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Max Days/Year</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Paid Leave</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Carry Forward</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Requires Document</th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr *ngFor="let leaveType of leaveTypes" class="hover:bg-gray-50">
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">{{ leaveType.name }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ leaveType.maxDaysPerYear }}</td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                      [ngClass]="leaveType.paid ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'">
                  {{ leaveType.paid ? 'Yes' : 'No' }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                      [ngClass]="leaveType.carryForward ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'">
                  {{ leaveType.carryForward ? 'Yes' : 'No' }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                      [ngClass]="leaveType.requiresDocument ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'">
                  {{ leaveType.requiresDocument ? 'Yes' : 'No' }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button (click)="editLeaveType(leaveType)" class="text-indigo-600 hover:text-indigo-900 mr-3">Edit</button>
                <button (click)="deleteLeaveType(leaveType.id)" class="text-red-600 hover:text-red-900">Delete</button>
              </td>
            </tr>
            <tr *ngIf="leaveTypes.length === 0">
              <td colspan="6" class="px-6 py-8 text-center text-gray-500">No leave types found</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Create/Edit Leave Type Modal -->
    <div *ngIf="showCreateModal || showEditModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div class="mt-3">
          <h3 class="text-lg font-medium text-gray-900 mb-4">{{ showCreateModal ? 'Create Leave Type' : 'Edit Leave Type' }}</h3>
          <form [formGroup]="leaveTypeForm" (ngSubmit)="saveLeaveType()">
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700">Name</label>
                <input type="text" formControlName="name" class="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2">
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700">Max Days Per Year</label>
                <input type="number" formControlName="maxDaysPerYear" class="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2">
              </div>
              <div class="space-y-3">
                <div class="flex items-center">
                  <input type="checkbox" formControlName="paid" class="h-4 w-4 text-blue-600 border-gray-300 rounded">
                  <label class="ml-2 block text-sm text-gray-900">Paid Leave</label>
                </div>
                <div class="flex items-center">
                  <input type="checkbox" formControlName="carryForward" class="h-4 w-4 text-blue-600 border-gray-300 rounded">
                  <label class="ml-2 block text-sm text-gray-900">Allow Carry Forward</label>
                </div>
                <div class="flex items-center">
                  <input type="checkbox" formControlName="requiresDocument" class="h-4 w-4 text-blue-600 border-gray-300 rounded">
                  <label class="ml-2 block text-sm text-gray-900">Requires Document</label>
                </div>
              </div>
            </div>
            <div class="flex justify-end space-x-3 mt-6">
              <button type="button" (click)="closeModal()" 
                      class="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300">
                Cancel
              </button>
              <button type="submit" [disabled]="leaveTypeForm.invalid"
                      class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50">
                {{ showCreateModal ? 'Create' : 'Update' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `
})
export class AdminLeaveTypeManagementComponent implements OnInit {
  leaveTypes: any[] = [];
  showCreateModal = false;
  showEditModal = false;
  leaveTypeForm: FormGroup;
  editingLeaveType: any = null;

  constructor(private http: HttpClient, private fb: FormBuilder, private cdr: ChangeDetectorRef) {
    this.leaveTypeForm = this.fb.group({
      name: ['', Validators.required],
      maxDaysPerYear: [0, [Validators.required, Validators.min(1)]],
      paid: [false],
      carryForward: [false],
      requiresDocument: [false]
    });
  }

  ngOnInit() {
    console.log('Leave type management initializing...');
    this.loadLeaveTypes();
  }

  loadLeaveTypes() {
    console.log('Loading leave types...');
    this.http.get<any[]>('http://localhost:8080/api/leave-types').subscribe({
      next: (data) => {
        console.log('Leave types loaded:', data);
        this.leaveTypes = [...data];
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading leave types:', error);
        this.leaveTypes = [];
        this.cdr.detectChanges();
      }
    });
  }

  editLeaveType(leaveType: any) {
    console.log('Editing leave type:', leaveType);
    this.editingLeaveType = { ...leaveType };
    this.leaveTypeForm.patchValue({
      name: leaveType.name,
      maxDaysPerYear: leaveType.maxDaysPerYear,
      paid: leaveType.paid,
      carryForward: leaveType.carryForward,
      requiresDocument: leaveType.requiresDocument
    });
    this.showEditModal = true;
    this.showCreateModal = false;
    console.log('Form values after patch:', this.leaveTypeForm.value);
  }

  saveLeaveType() {
    if (this.leaveTypeForm.valid) {
      const formData = {
        name: this.leaveTypeForm.value.name,
        maxDaysPerYear: this.leaveTypeForm.value.maxDaysPerYear,
        paid: this.leaveTypeForm.value.paid || false,
        carryForward: this.leaveTypeForm.value.carryForward || false,
        requiresDocument: this.leaveTypeForm.value.requiresDocument || false
      };
      console.log('Saving leave type:', formData);
      
      if (this.showCreateModal) {
        console.log('Creating new leave type');
        this.http.post('http://localhost:8080/api/leave-types', formData).subscribe({
          next: (response) => {
            console.log('Leave type created successfully:', response);
            this.loadLeaveTypes();
            this.closeModal();
          },
          error: (error) => {
            console.error('Error creating leave type:', error);
            alert('Error creating leave type: ' + (error.error?.message || error.message || 'Unknown error'));
          }
        });
      } else if (this.showEditModal && this.editingLeaveType) {
        console.log('Updating leave type with ID:', this.editingLeaveType.id);
        this.http.put(`http://localhost:8080/api/leave-types/${this.editingLeaveType.id}`, formData).subscribe({
          next: (response) => {
            console.log('Leave type updated successfully:', response);
            this.loadLeaveTypes();
            this.closeModal();
          },
          error: (error) => {
            console.error('Error updating leave type:', error);
            alert('Error updating leave type: ' + (error.error?.message || error.message || 'Unknown error'));
          }
        });
      }
    } else {
      console.log('Form is invalid:', this.leaveTypeForm.errors);
    }
  }

  deleteLeaveType(id: number) {
    if (confirm('Are you sure you want to delete this leave type?')) {
      this.http.delete(`http://localhost:8080/api/leave-types/${id}`).subscribe({
        next: () => this.loadLeaveTypes(),
        error: (error) => console.error('Error deleting leave type:', error)
      });
    }
  }

  closeModal() {
    console.log('Closing modal');
    this.showCreateModal = false;
    this.showEditModal = false;
    this.editingLeaveType = null;
    this.leaveTypeForm.reset({
      name: '',
      maxDaysPerYear: 0,
      paid: false,
      carryForward: false,
      requiresDocument: false
    });
  }
}