import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin-leave-policy',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="space-y-6">
      <div class="flex justify-between items-center">
        <h1 class="text-2xl font-bold text-gray-900">Leave Policy Configuration</h1>
      </div>

      <!-- Policy Configuration Form -->
      <div class="bg-white shadow rounded-lg p-6">
        <form [formGroup]="policyForm" (ngSubmit)="updatePolicy()">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Annual Leave Limit (Days)</label>
              <input type="number" formControlName="annualLeaveLimit" 
                     class="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500">
              <p class="text-sm text-gray-500 mt-1">Maximum annual leave days per employee</p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Monthly Accrual Rate (Days)</label>
              <input type="number" step="0.1" formControlName="monthlyAccrualRate" 
                     class="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500">
              <p class="text-sm text-gray-500 mt-1">Leave days accrued per month</p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Carry Forward Limit (Days)</label>
              <input type="number" formControlName="carryForwardLimit" 
                     class="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500">
              <p class="text-sm text-gray-500 mt-1">Maximum days that can be carried forward</p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Probation Period (Months)</label>
              <input type="number" formControlName="probationPeriod" 
                     class="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500">
              <p class="text-sm text-gray-500 mt-1">Probation period before leave eligibility</p>
            </div>
          </div>

          <div class="mt-6">
            <div class="flex items-center">
              <input type="checkbox" formControlName="includeWeekendsInCalculation" 
                     class="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500">
              <label class="ml-2 block text-sm text-gray-900">Include weekends in leave calculation</label>
            </div>
            <p class="text-sm text-gray-500 mt-1 ml-6">When enabled, weekends will be counted as leave days</p>
          </div>

          <div class="mt-8 flex justify-end">
            <button type="submit" [disabled]="policyForm.invalid || isUpdating"
                    class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md text-sm font-medium disabled:opacity-50">
              <span *ngIf="isUpdating">Updating...</span>
              <span *ngIf="!isUpdating">Update Policy</span>
            </button>
          </div>
        </form>

        <!-- Success/Error Messages -->
        <div *ngIf="successMessage" class="mt-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
          {{ successMessage }}
        </div>
        <div *ngIf="errorMessage" class="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {{ errorMessage }}
        </div>
      </div>

      <!-- Current Policy Summary -->
      <div class="bg-white shadow rounded-lg p-6">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Current Policy Summary</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div class="bg-blue-50 p-4 rounded-lg">
            <div class="text-2xl font-bold text-blue-600">{{ currentPolicy.annualLeaveLimit }}</div>
            <div class="text-sm text-gray-600">Annual Leave Limit</div>
          </div>
          <div class="bg-green-50 p-4 rounded-lg">
            <div class="text-2xl font-bold text-green-600">{{ currentPolicy.monthlyAccrualRate }}</div>
            <div class="text-sm text-gray-600">Monthly Accrual Rate</div>
          </div>
          <div class="bg-yellow-50 p-4 rounded-lg">
            <div class="text-2xl font-bold text-yellow-600">{{ currentPolicy.carryForwardLimit }}</div>
            <div class="text-sm text-gray-600">Carry Forward Limit</div>
          </div>
          <div class="bg-purple-50 p-4 rounded-lg">
            <div class="text-2xl font-bold text-purple-600">{{ currentPolicy.probationPeriod }}</div>
            <div class="text-sm text-gray-600">Probation Period (Months)</div>
          </div>
          <div class="bg-gray-50 p-4 rounded-lg">
            <div class="text-2xl font-bold text-gray-600">
              {{ currentPolicy.includeWeekendsInCalculation ? 'Yes' : 'No' }}
            </div>
            <div class="text-sm text-gray-600">Include Weekends</div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AdminLeavePolicyComponent implements OnInit {
  policyForm: FormGroup;
  currentPolicy: any = {
    annualLeaveLimit: 20,
    monthlyAccrualRate: 1.67,
    carryForwardLimit: 5,
    probationPeriod: 6,
    includeWeekendsInCalculation: false
  };
  
  isUpdating = false;
  successMessage = '';
  errorMessage = '';

  constructor(private http: HttpClient, private fb: FormBuilder, private cdr: ChangeDetectorRef) {
    this.policyForm = this.fb.group({
      annualLeaveLimit: [20, [Validators.required, Validators.min(1)]],
      monthlyAccrualRate: [1.67, [Validators.required, Validators.min(0.1)]],
      carryForwardLimit: [5, [Validators.required, Validators.min(0)]],
      probationPeriod: [6, [Validators.required, Validators.min(0)]],
      includeWeekendsInCalculation: [false]
    });
  }

  ngOnInit() {
    this.loadCurrentPolicy();
  }

  loadCurrentPolicy() {
    this.http.get<any>('http://localhost:8080/api/admin/leave-policy', {
      headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' }
    }).subscribe({
      next: (data) => {
        console.log('Loaded policy data:', data);
        this.currentPolicy = data;
        this.policyForm.patchValue(data);
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading policy:', error);
        this.policyForm.patchValue(this.currentPolicy);
      }
    });
  }

  updatePolicy() {
    if (this.policyForm.valid) {
      this.isUpdating = true;
      this.successMessage = '';
      this.errorMessage = '';
      
      const policyData = this.policyForm.value;
      console.log('Sending policy update:', policyData);
      
      this.http.put<any>('http://localhost:8080/api/admin/leave-policy', policyData).subscribe({
        next: (response) => {
          console.log('Policy update response:', response);
          this.currentPolicy = policyData;
          this.isUpdating = false;
          this.successMessage = 'Leave policy updated successfully!';
          this.cdr.detectChanges();
          
          setTimeout(() => {
            this.successMessage = '';
            this.cdr.detectChanges();
          }, 3000);
        },
        error: (error) => {
          console.error('Error updating policy:', error);
          this.errorMessage = error.error?.message || 'Failed to update leave policy. Please try again.';
          this.isUpdating = false;
          this.cdr.detectChanges();
          
          setTimeout(() => {
            this.errorMessage = '';
            this.cdr.detectChanges();
          }, 5000);
        }
      });
    }
  }
}