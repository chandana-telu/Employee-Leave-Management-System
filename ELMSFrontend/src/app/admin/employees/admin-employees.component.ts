import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin-employees',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="employees">
      <h2>Employee Management</h2>
      <div class="add-form">
        <input [(ngModel)]="newEmployee.name" placeholder="Name">
        <input [(ngModel)]="newEmployee.email" placeholder="Email">
        <input [(ngModel)]="newEmployee.department" placeholder="Department">
        <input [(ngModel)]="newEmployee.position" placeholder="Position">
        <button (click)="addEmployee()">Add Employee</button>
      </div>
      <div class="employee-list">
        <div class="employee-card" *ngFor="let employee of employees">
          <h4>{{employee.name}}</h4>
          <p>{{employee.email}}</p>
          <p>{{employee.department}} - {{employee.position}}</p>
          <button (click)="deleteEmployee(employee.id)">Delete</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .employees { 
      padding: 30px;
      background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
      min-height: 100vh;
      font-family: 'Poppins', sans-serif;
    }
    .employees h2 {
      color: #2c3e50;
      font-weight: 600;
      margin-bottom: 30px;
      font-size: 2.2rem;
      text-align: center;
    }
    .add-form { 
      margin-bottom: 30px; 
      display: flex; 
      gap: 15px;
      background: white;
      padding: 25px;
      border-radius: 15px;
      box-shadow: 0 8px 25px rgba(0,0,0,0.1);
    }
    .add-form input { 
      padding: 12px 16px; 
      border: 2px solid #ecf0f1; 
      border-radius: 10px;
      font-family: 'Poppins', sans-serif;
      transition: all 0.3s ease;
      flex: 1;
    }
    .add-form input:focus {
      border-color: #667eea;
      outline: none;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }
    .employee-list { 
      display: grid; 
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); 
      gap: 25px; 
    }
    .employee-card { 
      background: white;
      padding: 25px; 
      border-radius: 15px; 
      border: 1px solid rgba(255,255,255,0.2);
      box-shadow: 0 8px 25px rgba(0,0,0,0.1);
      transition: all 0.3s ease;
    }
    .employee-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 15px 35px rgba(0,0,0,0.15);
    }
    .employee-card h4 { 
      margin: 0 0 15px 0; 
      color: #2c3e50;
      font-weight: 600;
      font-size: 1.2rem;
    }
    .employee-card p { 
      margin: 8px 0; 
      color: #7f8c8d;
      font-weight: 400;
    }
    button { 
      background: linear-gradient(45deg, #667eea, #764ba2);
      color: white; 
      border: none; 
      padding: 12px 24px; 
      border-radius: 25px; 
      cursor: pointer;
      font-weight: 500;
      font-family: 'Poppins', sans-serif;
      transition: all 0.3s ease;
    }
    button:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
    }
  `]
})
export class AdminEmployeesComponent implements OnInit {
  employees: any[] = [];
  newEmployee = { name: '', email: '', department: '', position: '' };

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadEmployees();
  }

  loadEmployees() {
    this.http.get<any[]>('http://localhost:8080/api/employees').subscribe(data => {
      this.employees = data;
    });
  }

  addEmployee() {
    if (this.newEmployee.name && this.newEmployee.email) {
      this.http.post('http://localhost:8080/api/employees', this.newEmployee).subscribe(() => {
        this.loadEmployees();
        this.newEmployee = { name: '', email: '', department: '', position: '' };
      });
    }
  }

  deleteEmployee(id: number) {
    this.http.delete(`http://localhost:8080/api/employees/${id}`).subscribe(() => {
      this.loadEmployees();
    });
  }
}