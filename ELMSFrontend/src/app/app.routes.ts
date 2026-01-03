import { Routes } from '@angular/router';

// AUTH
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { ForgotPasswordComponent } from './auth/forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './auth/reset-password/reset-password.component';

// LAYOUT
import { LayoutComponent } from './layout/layout.component';

// ADMIN
import { AdminDashboardComponent } from './admin/dashboard/admin-dashboard.component';
import { AdminEmployeesComponent } from './admin/employees/admin-employees.component';
import { AdminLeaveTypesComponent } from './admin/leave-types/admin-leave-types.component';
import { AdminReportsComponent } from './admin/reports/admin-reports.component';

// MANAGER
import { ManagerDashboardComponent } from './manager/dashboard/manager-dashboard.component';
import { TeamCalendarComponent } from './manager/team-calendar/team-calendar.component';

export const routes: Routes = [

  // 🔐 AUTH (NO LAYOUT)
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'reset-password', component: ResetPasswordComponent },

  {
    path: 'admin/employees/add',
    loadComponent: () =>
      import('./admin/employees/add-employee.component')
        .then(m => m.AddEmployeeComponent)
  },

  // 🧱 WITH LAYOUT
  {
  path: '',
  component: LayoutComponent,
  children: [
    {
      path: 'admin',
      children: [
        { path: 'dashboard', component: AdminDashboardComponent },
        { path: 'employees', component: AdminEmployeesComponent },
        { path: 'leave-types', component: AdminLeaveTypesComponent },
        { path: 'reports', component: AdminReportsComponent }
      ]
    },
    {
      path: 'manager',
      children: [
        { path: 'dashboard', component: ManagerDashboardComponent },
        { path: 'team-calendar', component: TeamCalendarComponent }
      ]
    }
  ]
},

  { path: '**', redirectTo: 'login' }
];
