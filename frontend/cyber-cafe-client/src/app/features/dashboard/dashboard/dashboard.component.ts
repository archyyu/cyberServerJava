import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatGridListModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="dashboard">
      <h1>Dashboard</h1>
      
      <mat-grid-list cols="1" rowHeight="100px" [gutterSize]="'20px'">
        <mat-grid-tile>
          <mat-card class="stat-card online-users">
            <mat-card-content>
              <div class="stat-content">
                <mat-icon color="primary" class="stat-icon">people</mat-icon>
                <div class="stat-info">
                  <span class="stat-value">{{ onlineUsersCount() }}</span>
                  <span class="stat-label">Online Users</span>
                </div>
              </div>
            </mat-card-content>
          </mat-card>
        </mat-grid-tile>
        
        <mat-grid-tile>
          <mat-card class="stat-card total-members">
            <mat-card-content>
              <div class="stat-content">
                <mat-icon color="accent" class="stat-icon">person</mat-icon>
                <div class="stat-info">
                  <span class="stat-value">{{ totalMembers() }}</span>
                  <span class="stat-label">Total Members</span>
                </div>
              </div>
            </mat-card-content>
          </mat-card>
        </mat-grid-tile>
        
        <mat-grid-tile>
          <mat-card class="stat-card total-machines">
            <mat-card-content>
              <div class="stat-content">
                <mat-icon color="warn" class="stat-icon">computer</mat-icon>
                <div class="stat-info">
                  <span class="stat-value">{{ totalMachines() }}</span>
                  <span class="stat-label">Total Machines</span>
                </div>
              </div>
            </mat-card-content>
          </mat-card>
        </mat-grid-tile>
        
        <mat-grid-tile>
          <mat-card class="stat-card revenue">
            <mat-card-content>
              <div class="stat-content">
                <mat-icon color="" class="stat-icon">attach_money</mat-icon>
                <div class="stat-info">
                  <span class="stat-value">{{ totalRevenue() | currency:'RMB ' }}</span>
                  <span class="stat-label">Today's Revenue</span>
                </div>
              </div>
            </mat-card-content>
          </mat-card>
        </mat-grid-tile>
      </mat-grid-list>
      
      <div class="loading" *ngIf="loading()">
        <mat-spinner diameter="40"></mat-spinner>
      </div>
    </div>
  `,
  styles: [`
    .dashboard {
      padding: 20px;
    }
    
    h1 {
      margin-bottom: 20px;
      color: #333;
    }
    
    mat-grid-list {
      width: 100%;
    }
    
    .stat-card {
      width: 100%;
      height: 100%;
      border-radius: 8px;
    }
    
    .stat-content {
      display: flex;
      align-items: center;
      height: 100%;
      padding: 10px;
    }
    
    .stat-icon {
      font-size: 48px;
      margin-right: 20px;
    }
    
    .stat-info {
      display: flex;
      flex-direction: column;
    }
    
    .stat-value {
      font-size: 24px;
      font-weight: bold;
      line-height: 1;
    }
    
    .stat-label {
      font-size: 14px;
      color: #666;
      margin-top: 4px;
    }
    
    .loading {
      display: flex;
      justify-content: center;
      margin-top: 40px;
    }
    
    @media (min-width: 600px) {
      mat-grid-list {
        cols: 2;
      }
    }
    
    @media (min-width: 960px) {
      mat-grid-list {
        cols: 4;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  private api = inject(ApiService);
  private authService = inject(AuthService);

  loading = signal<boolean>(true);
  onlineUsersCount = signal<number>(0);
  totalMembers = signal<number>(0);
  totalMachines = signal<number>(0);
  totalRevenue = signal<number>(0);

  ngOnInit(): void {
    this.loadDashboardData();
  }

  private loadDashboardData(): void {
    this.loading.set(true);

    // Get online users
    this.api.getOnlineUsers().subscribe({
      next: (users: any[]) => {
        this.onlineUsersCount.set(users.length);
      },
      error: () => {
        this.onlineUsersCount.set(0);
      }
    });

    // Get members
    this.api.getMembers().subscribe({
      next: (members: any[]) => {
        this.totalMembers.set(members.length);
      },
      error: () => {
        this.totalMembers.set(0);
      }
    });

    // Get machines
    const gid = this.authService.getUser()?.gid || 1;
    this.api.getMachines(gid).subscribe({
      next: (machines: any[]) => {
        this.totalMachines.set(machines.length);
      },
      error: () => {
        this.totalMachines.set(0);
      }
    });

    // Get duty data for revenue
    this.api.getDutyData({ gid }).subscribe({
      next: (duty: any) => {
        this.totalRevenue.set(duty.totalRevenue || 0);
      },
      error: () => {
        this.totalRevenue.set(0);
      }
    });

    this.loading.set(false);
  }
}
