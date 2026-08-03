import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

/**
 * App shell: persistent sidebar + topbar around routed page content.
 * Nested routes render inside <router-outlet>. See design plan §3/§4.
 */
@Component({
  selector: 'app-shell-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: `./dashboard-layout.html`,
})
export class ShellLayoutComponent {}