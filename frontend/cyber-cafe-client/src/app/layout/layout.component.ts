import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router, ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule
  ],
  template: `
    <mat-sidenav-container class="sidenav-container">
      <mat-sidenav #sidenav [mode]="isMobile() ? 'over' : 'side'" [opened]="!isMobile()" class="sidenav">
        <mat-nav-list aria-label="Primary navigation">
          <a mat-list-item routerLink="/dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}" (click)="closeOnMobile()">
            <mat-icon>dashboard</mat-icon>
            <span>Dashboard</span>
          </a>
          <a mat-list-item routerLink="/online" routerLinkActive="active" (click)="closeOnMobile()">
            <mat-icon>people</mat-icon>
            <span>Online Users</span>
          </a>
          <a mat-list-item routerLink="/members" routerLinkActive="active" (click)="closeOnMobile()">
            <mat-icon>person</mat-icon>
            <span>Members</span>
          </a>
          <a mat-list-item routerLink="/member-types" routerLinkActive="active" (click)="closeOnMobile()">
            <mat-icon>group_work</mat-icon>
            <span>Member Types</span>
          </a>
          <a mat-list-item routerLink="/week-prices" routerLinkActive="active" (click)="closeOnMobile()">
            <mat-icon>attach_money</mat-icon>
            <span>Week Prices</span>
          </a>
          <a mat-list-item routerLink="/period-prices" routerLinkActive="active" (click)="closeOnMobile()">
            <mat-icon>schedule</mat-icon>
            <span>Period Prices</span>
          </a>
          <a mat-list-item routerLink="/machines" routerLinkActive="active" (click)="closeOnMobile()">
            <mat-icon>computer</mat-icon>
            <span>Machines</span>
          </a>
          <a mat-list-item routerLink="/areas" routerLinkActive="active" (click)="closeOnMobile()">
            <mat-icon>meeting_room</mat-icon>
            <span>Areas</span>
          </a>
          <a mat-list-item routerLink="/billing" routerLinkActive="active" (click)="closeOnMobile()">
            <mat-icon>receipt</mat-icon>
            <span>Billing</span>
          </a>
          <a mat-list-item routerLink="/settings" routerLinkActive="active" (click)="closeOnMobile()">
            <mat-icon>settings</mat-icon>
            <span>Settings</span>
          </a>
        </mat-nav-list>
      </mat-sidenav>
      
      <mat-toolbar color="primary" class="toolbar">
        <button mat-icon-button type="button" aria-label="Toggle navigation" (click)="sidenav.toggle()">
          <mat-icon>menu</mat-icon>
        </button>
        <span class="app-title">Cyber Cafe Management</span>
        <span class="spacer"></span>
        
        <span class="user-info">
          <strong>{{ authService.user()?.account }}</strong>
        </span>
        
        <button mat-icon-button type="button" aria-label="Open user menu" [matMenuTriggerFor]="userMenu">
          <mat-icon>account_circle</mat-icon>
        </button>
        
        <mat-menu #userMenu="matMenu">
          <button mat-menu-item (click)="logout()">
            <mat-icon>logout</mat-icon>
            <span>Logout</span>
          </button>
        </mat-menu>
      </mat-toolbar>
      
      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
    </mat-sidenav-container>
  `,
  styles: [`
    .sidenav-container {
      height: 100%;
    }
    
    .sidenav {
      width: 240px;
      max-width: 85vw;
      background-color: #f5f5f5;
    }
    
    .toolbar {
      position: sticky;
      top: 0;
      z-index: 2;
    }
    
    .spacer {
      flex: 1 1 auto;
    }
    
    .user-info {
      margin-right: 16px;
    }

    .app-title {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    
    .main-content {
      padding: 20px;
      height: calc(100% - 64px);
      overflow: auto;
    }
    
    .mat-list-item {
      cursor: pointer;
    }
    
    .mat-list-item.active {
      background-color: rgba(0, 0, 0, 0.04);
    }
    
    @media (max-width: 768px) {
      .user-info {
        display: none;
      }

      .app-title {
        font-size: 1rem;
      }

      .main-content {
        padding: 10px;
      }
    }
  `]
})
export class LayoutComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly breakpointObserver = inject(BreakpointObserver);

  readonly isMobile = toSignal(
    this.breakpointObserver.observe('(max-width: 768px)').pipe(map((state) => state.matches)),
    { initialValue: false }
  );

  @ViewChild('sidenav') private sidenav?: MatSidenav;

  ngOnInit(): void {
    // Initialization if needed
  }

  closeOnMobile(): void {
    if (this.isMobile()) {
      this.sidenav?.close();
    }
  }

  logout(): void {
    this.authService.logout();
  }
}
