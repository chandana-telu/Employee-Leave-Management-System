import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-team-calendar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="calendar">
      <h2>Team Calendar</h2>
      <div class="calendar-header">
        <button (click)="previousMonth()">&lt;</button>
        <h3>{{currentMonthYear}}</h3>
        <button (click)="nextMonth()">&gt;</button>
      </div>
      <div class="calendar-grid">
        <div class="day-header" *ngFor="let day of dayHeaders">{{day}}</div>
        <div class="day-cell" *ngFor="let day of calendarDays" 
             [class.other-month]="!day.currentMonth"
             [class.has-leave]="day.hasLeave">
          <span class="day-number">{{day.date}}</span>
          <div class="leave-info" *ngIf="day.hasLeave">
            <small>{{day.leaveInfo}}</small>
          </div>
        </div>
      </div>
      <div class="legend">
        <div class="legend-item">
          <div class="legend-color has-leave"></div>
          <span>Team member on leave</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .calendar { padding: 20px; }
    .calendar-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .calendar-header button { background: #007bff; color: white; border: none; padding: 8px 12px; border-radius: 4px; cursor: pointer; }
    .calendar-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 1px; background: #ddd; }
    .day-header { background: #f8f9fa; padding: 10px; text-align: center; font-weight: bold; }
    .day-cell { background: white; padding: 8px; min-height: 80px; position: relative; }
    .day-cell.other-month { background: #f5f5f5; color: #999; }
    .day-cell.has-leave { background: #fff3cd; border-left: 3px solid #ffc107; }
    .day-number { font-weight: bold; }
    .leave-info { margin-top: 5px; }
    .leave-info small { color: #856404; }
    .legend { margin-top: 20px; display: flex; gap: 20px; }
    .legend-item { display: flex; align-items: center; gap: 8px; }
    .legend-color { width: 20px; height: 20px; border-radius: 3px; }
    .legend-color.has-leave { background: #fff3cd; border-left: 3px solid #ffc107; }
  `]
})
export class TeamCalendarComponent implements OnInit {
  currentDate = new Date();
  dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  calendarDays: any[] = [];

  get currentMonthYear() {
    return this.currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }

  ngOnInit() {
    this.generateCalendar();
  }

  generateCalendar() {
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    this.calendarDays = [];
    const currentDate = new Date(startDate);

    for (let i = 0; i < 42; i++) {
      const isCurrentMonth = currentDate.getMonth() === month;
      const hasLeave = Math.random() > 0.8; // Random leave days for demo
      
      this.calendarDays.push({
        date: currentDate.getDate(),
        currentMonth: isCurrentMonth,
        hasLeave: hasLeave && isCurrentMonth,
        leaveInfo: hasLeave && isCurrentMonth ? 'John D.' : null
      });
      
      currentDate.setDate(currentDate.getDate() + 1);
    }
  }

  previousMonth() {
    this.currentDate.setMonth(this.currentDate.getMonth() - 1);
    this.generateCalendar();
  }

  nextMonth() {
    this.currentDate.setMonth(this.currentDate.getMonth() + 1);
    this.generateCalendar();
  }
}