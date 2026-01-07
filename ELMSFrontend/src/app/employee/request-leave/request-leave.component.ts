import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { LeaveService } from '../../core/services/leave.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-request-leave',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './request-leave.component.html'
})
export class RequestLeaveComponent implements OnInit {
  leaveForm: FormGroup;
  leaveTypes: any[] = [];
  isSubmitting = false;
  successMessage = '';
  errorMessage = '';
  minDate: string;

  constructor(
    private fb: FormBuilder,
    private leaveService: LeaveService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    // Set minimum date to today
    const today = new Date();
    this.minDate = today.toISOString().split('T')[0];
    
    this.leaveForm = this.fb.group({
      leaveTypeId: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      reason: ['', Validators.required],
      leaveOption: ['full-day', Validators.required],
      documents: [null]
    });
  }

  ngOnInit() {
    console.log('Loading leave types...');
    this.leaveService.getLeaveTypes().subscribe({
      next: (types) => {
        console.log('Leave types loaded:', types);
        this.leaveTypes = types;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading leave types:', error);
        this.errorMessage = 'Failed to load leave types';
      }
    });
  }

  onSubmit() {
    if (this.leaveForm.valid) {
      // Validate dates are not in the past
      const startDate = new Date(this.leaveForm.value.startDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (startDate < today) {
        this.errorMessage = 'Cannot apply for leave in the past. Please select current or future dates.';
        return;
      }
      
      this.isSubmitting = true;
      this.errorMessage = '';
      this.successMessage = '';
      
      // Get employee ID from email mapping
      const userEmail = localStorage.getItem('email');
      let employeeId = 1;
      
      if (userEmail === 'michael.thompson@nexustech.com') employeeId = 4;
      else if (userEmail === 'sarah.wilson@nexustech.com') employeeId = 5;
      else if (userEmail === 'john.doe@nexustech.com') employeeId = 6;
      else if (userEmail === 'jane.smith@nexustech.com') employeeId = 7;
      else if (userEmail === 'mike.johnson@nexustech.com') employeeId = 8;
      else if (userEmail === 'emily.davis@nexustech.com') employeeId = 9;
      else if (userEmail === 'robert.brown@nexustech.com') employeeId = 10;
      
      const formData = {
        ...this.leaveForm.value,
        employeeId: employeeId
      };
      
      console.log('Submitting leave request:', formData);
      
      this.leaveService.applyLeave(formData).subscribe({
        next: (response) => {
          console.log('Leave request response:', response);
          this.successMessage = 'Leave request submitted successfully!';
          this.leaveForm.reset();
          this.leaveForm.patchValue({ leaveOption: 'full-day' });
          this.isSubmitting = false;
          
          // Redirect after 2 seconds
          setTimeout(() => {
            this.router.navigate(['/employee/dashboard']);
          }, 2000);
        },
        error: (error) => {
          console.error('Error submitting leave request:', error);
          console.error('Error details:', error.error);
          this.errorMessage = error.error?.message || 'Failed to submit leave request. Please try again.';
          this.isSubmitting = false;
          this.cdr.detectChanges();
        }
      });
    } else {
      this.errorMessage = 'Please fill in all required fields.';
    }
  }
  
  onFileSelect(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.leaveForm.patchValue({ documents: file });
    }
  }
}