import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-manager-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard">
      <h2>Manager Dashboard</h2>
      <div class="pending-approvals">
        <h3>Pending Approvals ({{pendingCount}})</h3>
        <div class="approval-list">
          <div class="approval-card" *ngFor="let request of pendingRequests">
            <h4>{{request.employeeName}}</h4>
            <p>{{request.leaveType}} - {{request.days}} days</p>
            <p>{{request.startDate}} to {{request.endDate}}</p>
            <div class="actions">
              <button class="approve" (click)="approve(request.id)">Approve</button>
              <button class="reject" (click)="reject(request.id)">Reject</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { 
      padding: 30px;
      background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
      min-height: 100vh;
      font-family: 'Poppins', sans-serif;
    }
    .dashboard h2 {
      color: #2c3e50;
      font-weight: 600;
      margin-bottom: 25px;
      font-size: 2.2rem;
    }
    .pending-approvals h3 { 
      color: #e74c3c; 
      margin-bottom: 20px;
      font-weight: 500;
      font-size: 1.3rem;
    }
    .approval-list { 
      display: grid; 
      gap: 20px; 
      max-width: 800px;
    }
    .approval-card { 
      background: white;
      padding: 25px; 
      border-radius: 15px; 
      border-left: 5px solid #f39c12;
      box-shadow: 0 8px 25px rgba(0,0,0,0.1);
      transition: all 0.3s ease;
    }
    .approval-card:hover {
      transform: translateX(10px);
      box-shadow: 0 12px 35px rgba(0,0,0,0.15);
    }
    .approval-card h4 { 
      margin: 0 0 15px 0; 
      color: #2c3e50;
      font-weight: 600;
    }
    .approval-card p { 
      margin: 8px 0; 
      color: #7f8c8d;
      font-weight: 400;
    }
    .actions { 
      margin-top: 20px; 
      display: flex; 
      gap: 15px; 
    }
    .approve { 
      background: linear-gradient(45deg, #27ae60, #2ecc71);
      color: white; 
      border: none; 
      padding: 10px 20px; 
      border-radius: 25px; 
      cursor: pointer;
      font-weight: 500;
      transition: all 0.3s ease;
    }
    .approve:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(39, 174, 96, 0.4);
    }
    .reject { 
      background: linear-gradient(45deg, #e74c3c, #c0392b);
      color: white; 
      border: none; 
      padding: 10px 20px; 
      border-radius: 25px; 
      cursor: pointer;
      font-weight: 500;
      transition: all 0.3s ease;
    }
    .reject:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(231, 76, 60, 0.4);
    }
  `]
})
export class ManagerDashboardComponent implements OnInit {
  pendingRequests = [
    { id: 1, employeeName: 'John Doe', leaveType: 'Annual Leave', days: 3, startDate: '2024-01-15', endDate: '2024-01-17' },
    { id: 2, employeeName: 'Jane Smith', leaveType: 'Sick Leave', days: 2, startDate: '2024-01-20', endDate: '2024-01-21' }
  ];

  get pendingCount() {
    return this.pendingRequests.length;
  }

  ngOnInit() {}

  approve(requestId: number) {
    console.log('Approve request:', requestId);
    this.pendingRequests = this.pendingRequests.filter(r => r.id !== requestId);
  }

  reject(requestId: number) {
    console.log('Reject request:', requestId);
    this.pendingRequests = this.pendingRequests.filter(r => r.id !== requestId);
  }
}