import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { LayoutComponent } from './layout/layout.component';
import { AdminDashboardComponent } from './admin/dashboard/admin-dashboard.component';
import { AdminEmployeeManagementComponent } from './admin/admin-employee-management.component';
import { AdminLeaveTypeManagementComponent } from './admin/admin-leave-type-management.component';
import { AdminLeavePolicyComponent } from './admin/admin-leave-policy.component';
import { AdminReportsComponent } from './admin/reports/admin-reports.component';
import { ManagerDashboardComponent } from './manager/dashboard/manager-dashboard.component';
import { TeamCalendarComponent } from './manager/team-calendar/team-calendar.component';
import { TeamManagementComponent } from './manager/team-management/team-management.component';
import { ManagerReportsComponent } from './manager/reports/manager-reports.component';
import { EmployeeDashboardComponent } from './employee/dashboard/employee-dashboard.component';
import { RequestLeaveComponent } from './employee/request-leave/request-leave.component';
import { LeaveHistoryComponent } from './employee/leave-history/leave-history.component';
import { ManageLeavesComponent } from './employee/manage-leaves/manage-leaves.component';
import { NotificationsComponent } from './employee/notifications/notifications.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  
  { 
    path: '', 
    component: LayoutComponent, 
    children: [
      { path: 'admin', children: [
        { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
        { path: 'dashboard', component: AdminDashboardComponent },
        { path: 'employees', component: AdminEmployeeManagementComponent },
        { path: 'leave-types', component: AdminLeaveTypeManagementComponent },
        { path: 'leave-policy', component: AdminLeavePolicyComponent },
        { path: 'reports', component: AdminReportsComponent }
      ]},
      { path: 'manager', children: [
        { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
        { path: 'dashboard', component: ManagerDashboardComponent },
        { path: 'leave-request', component: RequestLeaveComponent },
        { path: 'team-calendar', component: TeamCalendarComponent },
        { path: 'team-management', component: TeamManagementComponent },
        { path: 'reports', component: ManagerReportsComponent }
      ]},
      { path: 'employee', children: [
        { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
        { path: 'dashboard', component: EmployeeDashboardComponent },
        { path: 'request-leave', component: RequestLeaveComponent },
        { path: 'leave-history', component: LeaveHistoryComponent },
        { path: 'manage-leaves', component: ManageLeavesComponent },
        { path: 'notifications', component: NotificationsComponent }
      ]}
    ]
  },
  { path: '**', redirectTo: 'login' }
];