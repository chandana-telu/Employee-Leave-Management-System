import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin-leave-types',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="leave-types">
      <h2>Leave Type Management</h2>
      <div class="add-form">
        <input [(ngModel)]="newLeaveType.name" placeholder="Leave Type Name">
        <input [(ngModel)]="newLeaveType.maxDays" type="number" placeholder="Max Days">
        <button (click)="addLeaveType()">Add Leave Type</button>
      </div>
      <div class="types-list">
        <div class="type-card" *ngFor="let type of leaveTypes">
          <h4>{{type.name}}</h4>
          <p>Max Days: {{type.maxDays}}</p>
          <button (click)="deleteType(type.id)">Delete</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .leave-types { padding: 20px; }
    .add-form { margin-bottom: 20px; display: flex; gap: 10px; }
    .add-form input { padding: 8px; border: 1px solid #ddd; border-radius: 4px; }
    .types-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 15px; }
    .type-card { background: #f9f9f9; padding: 15px; border-radius: 8px; border: 1px solid #ddd; }
    button { background: #007bff; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer; }
    button:hover { background: #0056b3; }
  `]
})
export class AdminLeaveTypesComponent implements OnInit {
  leaveTypes: any[] = [];
  newLeaveType = { name: '', maxDays: 0 };

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadLeaveTypes();
    this.initializeDefaultTypes();
  }

  initializeDefaultTypes() {
    const defaultTypes = [
      { name: 'CASUAL', maxDays: 12 },
      { name: 'SICK', maxDays: 10 },
      { name: 'EARNED', maxDays: 21 }
    ];
    
    defaultTypes.forEach(type => {
      this.http.post('http://localhost:8080/api/leave-types', type).subscribe(() => {
        this.loadLeaveTypes();
      });
    });
  }

  loadLeaveTypes() {
    this.http.get<any[]>('http://localhost:8080/api/leave-types').subscribe(data => {
      this.leaveTypes = data;
    });
  }

  addLeaveType() {
    if (this.newLeaveType.name && this.newLeaveType.maxDays > 0) {
      this.http.post('http://localhost:8080/api/leave-types', this.newLeaveType).subscribe(() => {
        this.loadLeaveTypes();
        this.newLeaveType = { name: '', maxDays: 0 };
      });
    }
  }

  deleteType(id: number) {
    this.http.delete(`http://localhost:8080/api/leave-types/${id}`).subscribe(() => {
      this.loadLeaveTypes();
    });
  }
}