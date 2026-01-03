import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  template: `
    <!-- NAVBAR / HEADER CAN GO HERE -->
    <div class="app-layout">
      <router-outlet></router-outlet>
    </div>
  `
})
export class LayoutComponent {}
