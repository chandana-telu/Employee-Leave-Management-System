import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';
import { LeaveService } from '../../core/services/leave.service';

@Component({
  selector: 'app-team-calendar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-2xl font-bold text-gray-900 mb-2">Team Calendar</h2>
        <p class="text-gray-600">View your team's leave schedule and identify potential conflicts</p>
      </div>

      <!-- Calendar Controls -->
      <div class="bg-white shadow rounded-lg p-6">
        <div class="flex justify-between items-center mb-4">
          <div class="flex items-center space-x-4">
            <button (click)="previousMonth()" class="p-2 rounded-md bg-gray-100 hover:bg-gray-200">
              <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
              </svg>
            </button>
            <h3 class="text-xl font-semibold text-gray-900">{{ currentMonth | date:'MMMM yyyy' }}</h3>
            <button (click)="nextMonth()" class="p-2 rounded-md bg-gray-100 hover:bg-gray-200">
              <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
              </svg>
            </button>
          </div>
          <button (click)="goToToday()" class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
            Today
          </button>
        </div>

        <!-- Legend -->
        <div class="flex flex-wrap gap-4 mb-6">
          <div *ngFor="let leaveType of leaveTypes" class="flex items-center">
            <div class="w-4 h-4 rounded mr-2" [style.background-color]="getLeaveTypeColor(leaveType.name)"></div>
            <span class="text-sm text-gray-600">{{ leaveType.name }}</span>
          </div>
        </div>

        <!-- Calendar Grid -->
        <div class="grid grid-cols-7 gap-1">
          <!-- Day Headers -->
          <div *ngFor="let day of dayHeaders" class="p-2 text-center text-sm font-medium text-gray-500 bg-gray-50">
            {{ day }}
          </div>
          
          <!-- Calendar Days -->
          <div *ngFor="let day of calendarDays" 
               class="min-h-24 p-1 border border-gray-200 relative"
               [ngClass]="{
                 'bg-gray-50': !day.isCurrentMonth,
                 'bg-blue-50': day.isToday,
                 'bg-red-50': day.hasOverlap
               }">
            <div class="text-sm font-medium mb-1"
                 [ngClass]="{
                   'text-red-600': day.isSunday || day.isHoliday,
                   'text-gray-900': !day.isSunday && !day.isHoliday
                 }">
              {{ day.date.getDate() }}
              <span *ngIf="day.isHoliday" class="text-xs block">{{ day.holidayName }}</span>
            </div>
            
            <!-- Leave Events -->
            <div class="space-y-1">
              <div *ngFor="let event of day.events" 
                   class="text-xs p-1 rounded text-white truncate cursor-pointer"
                   [style.background-color]="event.color"
                   (click)="showEventDetails(event)"
                   [title]="event.title">
                {{ event.employeeName }}
              </div>
            </div>
            
            <!-- Overlap Indicator -->
            <div *ngIf="day.hasOverlap" class="absolute top-1 right-1">
              <span class="inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-red-500 rounded-full">
                {{ day.overlapCount }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Team Leave Summary -->
      <div class="bg-white shadow rounded-lg p-6">
        <h3 class="text-lg font-medium text-gray-900 mb-4">This Month's Leave Summary</h3>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="text-center">
            <div class="text-2xl font-bold text-blue-600">{{ monthlyStats.totalLeaves }}</div>
            <div class="text-sm text-gray-500">Total Leaves</div>
          </div>
          <div class="text-center">
            <div class="text-2xl font-bold text-orange-600">{{ monthlyStats.totalDays }}</div>
            <div class="text-sm text-gray-500">Total Days</div>
          </div>
          <div class="text-center">
            <div class="text-2xl font-bold text-green-600">{{ monthlyStats.availability }}%</div>
            <div class="text-sm text-gray-500">Team Availability</div>
          </div>
        </div>
      </div>

      <!-- Upcoming Conflicts -->
      <div *ngIf="upcomingConflicts.length > 0" class="bg-white shadow rounded-lg p-6">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Upcoming Leave Conflicts</h3>
        <div class="space-y-3">
          <div *ngFor="let conflict of upcomingConflicts" class="flex items-center justify-between p-3 bg-red-50 rounded-lg">
            <div>
              <div class="font-medium text-red-900">{{ conflict.date | date:'MMM dd, yyyy' }}</div>
              <div class="text-sm text-red-700">{{ conflict.employees.join(', ') }} will be on leave</div>
            </div>
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
              {{ conflict.count }} people
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Event Details Modal -->
    <div *ngIf="showEventModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div class="mt-3" *ngIf="selectedEvent">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Leave Details</h3>
          <div class="space-y-2 text-sm">
            <div><span class="font-medium">Employee:</span> {{ selectedEvent.employeeName }}</div>
            <div><span class="font-medium">Leave Type:</span> {{ selectedEvent.leaveType }}</div>
            <div><span class="font-medium">Start Date:</span> {{ selectedEvent.start | date:'fullDate' }}</div>
            <div><span class="font-medium">End Date:</span> {{ selectedEvent.end | date:'fullDate' }}</div>
          </div>
          <div class="flex justify-end mt-4">
            <button (click)="closeEventModal()" class="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400">Close</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class TeamCalendarComponent implements OnInit {
  currentMonth = new Date();
  calendarDays: any[] = [];
  dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  teamLeaves: any[] = [];
  leaveTypes: any[] = [];
  showEventModal = false;
  selectedEvent: any = null;
  managerId: number = 0;
  indianHolidays: { month: number, day: number, name: string }[] = [
    { month: 0, day: 1, name: 'New Year' },
    { month: 0, day: 26, name: 'Republic Day' },
    { month: 4, day: 1, name: 'May Day' },
    { month: 7, day: 15, name: 'Independence Day' },
    { month: 9, day: 2, name: 'Gandhi Jayanti' },
    { month: 11, day: 25, name: 'Christmas' }
  ];
  
  monthlyStats = {
    totalLeaves: 0,
    totalDays: 0,
    availability: 100
  };
  
  upcomingConflicts: any[] = [];

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private leaveService: LeaveService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.getManagerIdFromBackend();
  }

  private getManagerIdFromBackend() {
    const userEmail = localStorage.getItem('email') || this.authService.getCurrentUserEmail();
    if (!userEmail) {
      console.error('No email found in storage');
      return;
    }
    this.http.get<any>(`http://localhost:8080/api/auth/user?email=${userEmail}`).subscribe({
      next: (user) => {
        this.managerId = user.id;
        console.log('User role:', user.role);
        this.loadLeaveTypes();
        this.loadCalendarData();
      },
      error: (error) => {
        console.error('Error fetching user data:', error);
        this.managerId = 0;
      }
    });
  }

  private getManagerId(): number {
    return this.managerId;
  }

  loadLeaveTypes() {
    this.leaveService.getLeaveTypes().subscribe({
      next: (types) => {
        this.leaveTypes = types;
        this.cdr.detectChanges();
      },
      error: (error) => console.error('Error loading leave types:', error)
    });
  }

  loadCalendarData() {
    if (!this.managerId) return;
    this.http.get<any[]>(`http://localhost:8080/api/manager/team/calendar?managerId=${this.managerId}`)
      .subscribe({
        next: (leaves) => {
          this.teamLeaves = leaves;
          this.generateCalendar();
          this.calculateMonthlyStats();
          this.identifyConflicts();
          this.cdr.detectChanges();
        },
        error: (error) => console.error('Error loading calendar data:', error)
      });
  }

  getLeaveTypeColor(leaveTypeName: string): string {
    const colorMap: { [key: string]: string } = {
      'Annual Leave': '#3b82f6',
      'Sick Leave': '#ef4444',
      'Casual Leave': '#f97316',
      'Maternity Leave': '#ec4899',
      'Paternity Leave': '#a855f7',
      'Unpaid Leave': '#6b7280'
    };
    return colorMap[leaveTypeName] || '#3b82f6';
  }

  generateCalendar() {
    const year = this.currentMonth.getFullYear();
    const month = this.currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    this.calendarDays = [];
    const today = new Date();
    
    for (let i = 0; i < 42; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      
      const dayEvents = this.getEventsForDate(date);
      const hasOverlap = dayEvents.length > 1;
      const isSunday = date.getDay() === 0;
      const holiday = this.getHolidayForDate(date);
      
      this.calendarDays.push({
        date: date,
        isCurrentMonth: date.getMonth() === month,
        isToday: this.isSameDay(date, today),
        events: dayEvents,
        hasOverlap: hasOverlap,
        overlapCount: dayEvents.length,
        isSunday: isSunday,
        isHoliday: holiday !== null,
        holidayName: holiday
      });
    }
  }

  getEventsForDate(date: Date): any[] {
    const events = this.teamLeaves.filter(leave => {
      const startParts = leave.start.split('-');
      const endParts = leave.end.split('-');
      const startDate = new Date(parseInt(startParts[0]), parseInt(startParts[1]) - 1, parseInt(startParts[2]));
      const endDate = new Date(parseInt(endParts[0]), parseInt(endParts[1]) - 1, parseInt(endParts[2]));
      
      const compareDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const isInRange = compareDate >= startDate && compareDate <= endDate;
      
      if (isInRange) {
        console.log('Match found:', leave.employeeName, 'on', date.toDateString());
      }
      
      return isInRange;
    });
    return events;
  }

  isSameDay(date1: Date, date2: Date): boolean {
    return date1.getDate() === date2.getDate() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getFullYear() === date2.getFullYear();
  }

  getHolidayForDate(date: Date): string | null {
    const holiday = this.indianHolidays.find(h => 
      h.month === date.getMonth() && h.day === date.getDate()
    );
    return holiday ? holiday.name : null;
  }

  previousMonth() {
    this.currentMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() - 1, 1);
    this.loadCalendarData();
  }

  nextMonth() {
    this.currentMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() + 1, 1);
    this.loadCalendarData();
  }

  goToToday() {
    this.currentMonth = new Date();
    this.loadCalendarData();
  }

  showEventDetails(event: any) {
    this.selectedEvent = event;
    this.showEventModal = true;
  }

  closeEventModal() {
    this.showEventModal = false;
    this.selectedEvent = null;
  }

  calculateMonthlyStats() {
    const monthStart = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth(), 1);
    const monthEnd = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() + 1, 0);
    
    const monthlyLeaves = this.teamLeaves.filter(leave => {
      const startParts = leave.start.split('-');
      const startDate = new Date(parseInt(startParts[0]), parseInt(startParts[1]) - 1, parseInt(startParts[2]));
      return startDate >= monthStart && startDate <= monthEnd;
    });
    
    this.monthlyStats.totalLeaves = monthlyLeaves.length;
    
    // Calculate total days by parsing dates properly
    this.monthlyStats.totalDays = monthlyLeaves.reduce((total, leave) => {
      const startParts = leave.start.split('-');
      const endParts = leave.end.split('-');
      const startDate = new Date(parseInt(startParts[0]), parseInt(startParts[1]) - 1, parseInt(startParts[2]));
      const endDate = new Date(parseInt(endParts[0]), parseInt(endParts[1]) - 1, parseInt(endParts[2]));
      const days = Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      return total + days;
    }, 0);
    
    // Get actual team size from backend
    this.http.get<any[]>(`http://localhost:8080/api/manager/team/members?managerId=${this.managerId}`)
      .subscribe({
        next: (teamMembers) => {
          const teamSize = teamMembers.length;
          const workingDays = 22; // Working days per month
          const totalWorkingDays = teamSize * workingDays;
          this.monthlyStats.availability = Math.round(((totalWorkingDays - this.monthlyStats.totalDays) / totalWorkingDays) * 100);
          this.cdr.detectChanges();
        },
        error: (error) => console.error('Error loading team members:', error)
      });
  }

  identifyConflicts() {
    const conflicts: { [key: string]: any } = {};
    const today = new Date();
    const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate());
    
    this.calendarDays.forEach(day => {
      if (day.hasOverlap && day.date >= today && day.date <= nextMonth) {
        const dateKey = day.date.toDateString();
        conflicts[dateKey] = {
          date: day.date,
          count: day.overlapCount,
          employees: day.events.map((e: any) => e.employeeName)
        };
      }
    });
    
    this.upcomingConflicts = Object.values(conflicts).slice(0, 5); // Show top 5 conflicts
  }
}