import { Routes } from '@angular/router';
import { AdminDashboardComponent } from './admin/dashboard/admin-dashboard.component';
import { ManagerDashboardComponent } from './manager/dashboard/manager-dashboard.component';
import { TeamCalendarComponent } from './manager/team-calendar/team-calendar.component';
import { AdminEmployeesComponent } from './admin/employees/admin-employees.component';
import { AdminLeaveTypesComponent } from './admin/leave-types/admin-leave-types.component';
import { AdminReportsComponent } from './admin/reports/admin-reports.component';

export const routes: Routes = [
  { path: '', redirectTo: '/admin/dashboard', pathMatch: 'full' },
  { path: 'admin/dashboard', component: AdminDashboardComponent },
  { path: 'admin/employees', component: AdminEmployeesComponent },
  { path: 'admin/leave-types', component: AdminLeaveTypesComponent },
  { path: 'admin/reports', component: AdminReportsComponent },
  { path: 'manager/dashboard', component: ManagerDashboardComponent },
  { path: 'manager/team-calendar', component: TeamCalendarComponent }
];
