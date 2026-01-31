import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-employee-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './employee-dashboard.component.html'
})
export class EmployeeDashboardComponent implements OnInit, OnDestroy {
  leaveBalance: any[] = [];
  totalAvailable = 0;
  totalUsed = 0;
  pendingRequests = 0;
  recentRequests: any[] = [];
  leaveTypes: any[] = [];
  private routerSubscription?: Subscription;

  constructor(private router: Router, private http: HttpClient, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadDashboardData();
    
    // Reload data when navigating back to dashboard
    this.routerSubscription = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      if (this.router.url === '/employee/dashboard') {
        this.loadDashboardData();
      }
    });
  }

  ngOnDestroy() {
    this.routerSubscription?.unsubscribe();
  }

  loadDashboardData() {
    this.loadLeaveTypes();
    this.loadPendingRequests();
  }

  loadLeaveTypes() {
    this.http.get<any[]>('http://localhost:8080/api/leave-types').subscribe({
      next: (types) => {
        this.leaveTypes = types;
        this.loadLeaveBalance();
      },
      error: (error) => console.error('Error loading leave types:', error)
    });
  }

  loadLeaveBalance() {
    // Get employee ID from localStorage or token
    const userEmail = localStorage.getItem('email');
    let employeeId = 1; // default
    
    // Map email to employee ID
    if (userEmail === 'john.doe@nexustech.com') employeeId = 6;
    else if (userEmail === 'jane.smith@nexustech.com') employeeId = 7;
    else if (userEmail === 'mike.johnson@nexustech.com') employeeId = 8;
    else if (userEmail === 'emily.davis@nexustech.com') employeeId = 9;
    else if (userEmail === 'robert.brown@nexustech.com') employeeId = 10;
    
    console.log('Loading balance for employee ID:', employeeId);
    
    this.http.get<any[]>(`http://localhost:8080/api/leaves/balance/${employeeId}`)
      .subscribe({
        next: (balance) => {
          console.log('Balance response:', balance);
          this.leaveBalance = balance;
          this.loadRecentRequests(); // Load requests first to calculate used days
        },
        error: (error) => {
          console.error('Error loading leave balance:', error);
        }
      });
  }

  loadPendingRequests() {
    const userEmail = localStorage.getItem('email');
    let employeeId = 1;
    
    if (userEmail === 'john.doe@nexustech.com') employeeId = 6;
    else if (userEmail === 'jane.smith@nexustech.com') employeeId = 7;
    else if (userEmail === 'mike.johnson@nexustech.com') employeeId = 8;
    else if (userEmail === 'emily.davis@nexustech.com') employeeId = 9;
    else if (userEmail === 'robert.brown@nexustech.com') employeeId = 10;
    
    this.http.get<any[]>(`http://localhost:8080/api/leaves/employee/${employeeId}`)
      .subscribe({
        next: (requests) => {
          this.pendingRequests = requests.filter(req => req.status === 'PENDING').length;
          this.cdr.detectChanges(); // Force UI update
        },
        error: (error) => {
          console.error('Error loading pending requests:', error);
        }
      });
  }

  calculateTotals() {
    console.log('Calculating totals from balance:', this.leaveBalance);
    
    // Find Annual Leave by leaveTypeId 1 (first occurrence)
    const annualBalance = this.leaveBalance.find(item => item.leaveTypeId === 1);
    
    this.totalAvailable = annualBalance ? annualBalance.remainingDays : 0;
    this.totalUsed = annualBalance ? (annualBalance.totalDays - annualBalance.remainingDays) : 0;
    
    console.log('Total Available:', this.totalAvailable, 'Total Used:', this.totalUsed);
  }

  navigateToRequestLeave() {
    this.router.navigate(['/employee/request-leave']);
  }

  navigateToHistory() {
    this.router.navigate(['/employee/leave-history']);
  }

  navigateToCalendar() {
    this.router.navigate(['/manager/team-calendar']);
  }

  loadRecentRequests() {
    const userEmail = localStorage.getItem('email');
    let employeeId = 1;
    
    if (userEmail === 'john.doe@nexustech.com') employeeId = 6;
    else if (userEmail === 'jane.smith@nexustech.com') employeeId = 7;
    else if (userEmail === 'mike.johnson@nexustech.com') employeeId = 8;
    else if (userEmail === 'emily.davis@nexustech.com') employeeId = 9;
    else if (userEmail === 'robert.brown@nexustech.com') employeeId = 10;
    
    this.http.get<any[]>(`http://localhost:8080/api/leaves/employee/${employeeId}`)
      .subscribe({
        next: (requests) => {
          // Get recent 2 requests, sorted by applied date
          this.recentRequests = requests
            .sort((a, b) => new Date(b.appliedOn).getTime() - new Date(a.appliedOn).getTime())
            .slice(0, 2);
          this.calculateTotals();
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error loading recent requests:', error);
        }
      });
  }

  getStatusClass(status: string): string {
    switch(status) {
      case 'APPROVED': return 'bg-green-100 text-green-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  getLeaveTypeName(typeId: number): string {
    const leaveType = this.leaveTypes.find(t => t.id === typeId);
    return leaveType ? leaveType.name : 'Leave';
  }
}