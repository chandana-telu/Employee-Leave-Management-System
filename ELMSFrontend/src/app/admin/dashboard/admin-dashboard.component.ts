import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard">
      <h2>Admin Dashboard</h2>
      <div class="stats-grid">
        <div class="stat-card">
          <h3>Total Requests</h3>
          <p>{{summary?.totalRequests || 0}}</p>
        </div>
        <div class="stat-card">
          <h3>Pending</h3>
          <p>{{summary?.pendingRequests || 0}}</p>
        </div>
        <div class="stat-card">
          <h3>Approved</h3>
          <p>{{summary?.approvedRequests || 0}}</p>
        </div>
        <div class="stat-card">
          <h3>Rejected</h3>
          <p>{{summary?.rejectedRequests || 0}}</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { 
      padding: 30px; 
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
      min-height: 100vh;
      font-family: 'Poppins', sans-serif;
    }
    .dashboard h2 {
      color: #2c3e50;
      font-weight: 600;
      margin-bottom: 30px;
      text-align: center;
      font-size: 2.5rem;
    }
    .stats-grid { 
      display: grid; 
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); 
      gap: 25px; 
      max-width: 1200px;
      margin: 0 auto;
    }
    .stat-card { 
      background: white;
      padding: 30px; 
      border-radius: 20px; 
      text-align: center;
      box-shadow: 0 10px 30px rgba(0,0,0,0.1);
      transition: all 0.3s ease;
      border: 1px solid rgba(255,255,255,0.2);
    }
    .stat-card:hover {
      transform: translateY(-10px);
      box-shadow: 0 20px 40px rgba(0,0,0,0.15);
    }
    .stat-card h3 { 
      margin: 0 0 15px 0; 
      color: #34495e;
      font-weight: 500;
      font-size: 1.1rem;
    }
    .stat-card p { 
      font-size: 2.5rem; 
      font-weight: 700; 
      margin: 0; 
      background: linear-gradient(45deg, #667eea, #764ba2);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  summary: any;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadSummary();
  }

  loadSummary() {
    this.http.get('http://localhost:8080/api/admin/reports/summary').subscribe((data: any) => {
      this.summary = data;
    });
  }
}