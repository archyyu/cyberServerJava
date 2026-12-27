import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { ConfirmationDialogComponent } from '../../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { ActivateMemberDialogComponent } from '../../../shared/components/activate-member-dialog/activate-member-dialog.component';
import { OnlineUserResponse } from '../../../core/models/online.model';

@Component({
  selector: 'app-online-users',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatMenuModule
  ],
  providers: [MatSnackBar],
  template: `
    <div class="online-users">
      <div class="header">
        <h1>Online Users</h1>
        <div class="actions">
          <button mat-raised-button color="accent" (click)="openActivateDialog()" [disabled]="loading()">
            <mat-icon>person_add</mat-icon>
            Active
          </button>
          <button mat-raised-button color="warn" (click)="stopAllCost()" [disabled]="loading()">
            <mat-icon>stop</mat-icon>
            Stop All Cost
          </button>
          <button mat-raised-button color="primary" (click)="refresh()" [disabled]="loading()">
            <mat-icon>refresh</mat-icon>
            Refresh
          </button>
        </div>
      </div>
      
      <mat-card>
        <mat-card-content>
          <div class="table-container">
            <table mat-table [dataSource]="onlineUsers()" class="mat-elevation-z8">
              <ng-container matColumnDef="memberId">
                <th mat-header-cell *matHeaderCellDef>ID</th>
                <td mat-cell *matCellDef="let user">{{ user.memberId }}</td>
              </ng-container>
              
              <ng-container matColumnDef="account">
                <th mat-header-cell *matHeaderCellDef>Account</th>
                <td mat-cell *matCellDef="let user">{{ user.account }}</td>
              </ng-container>
              
              <ng-container matColumnDef="memberName">
                <th mat-header-cell *matHeaderCellDef>Name</th>
                <td mat-cell *matCellDef="let user">{{ user.memberName }}</td>
              </ng-container>
              
              <ng-container matColumnDef="machineName">
                <th mat-header-cell *matHeaderCellDef>Machine</th>
                <td mat-cell *matCellDef="let user">{{ user.machineName }}</td>
              </ng-container>
              
              <ng-container matColumnDef="areaName">
                <th mat-header-cell *matHeaderCellDef>Area</th>
                <td mat-cell *matCellDef="let user">{{ user.areaName }}</td>
              </ng-container>
              
              <ng-container matColumnDef="onlineStartTime">
                <th mat-header-cell *matHeaderCellDef>Start Time</th>
                <td mat-cell *matCellDef="let user">{{ formatDate(user.onlineStartTime) }}</td>
              </ng-container>

              <ng-container matColumnDef="nextCostTimestamp">
                <th mat-header-cell *matHeaderCellDef>Next Cost Time</th>
                <td mat-cell *matCellDef="let user">{{ formatDate(user.nextCostTimestamp) }}</td>
              </ng-container>

              <ng-container matColumnDef="balance">
                <th mat-header-cell *matHeaderCellDef>Balance</th>
                <td mat-cell *matCellDef="let user">
                  <mat-chip class="balance-chip" [color]="getBalanceColor(user)">
                    {{ (user.baseBalance + user.awardBalance + user.cashBalance)/100 | currency:'RMB ' }}
                  </mat-chip>
                </td>
              </ng-container>
              
              <ng-container matColumnDef="cost">
                <th mat-header-cell *matHeaderCellDef>Cost So Far</th>
                <td mat-cell *matCellDef="let user">{{ user.allHadCost/100 | currency:'RMB ' }}</td>
              </ng-container>
              
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Actions</th>
                <td mat-cell *matCellDef="let user">
                  <button mat-icon-button [matMenuTriggerFor]="menu">
                    <mat-icon>more_vert</mat-icon>
                  </button>
                  <mat-menu #menu="matMenu">
                    <button mat-menu-item (click)="viewDetails(user)">
                      <mat-icon>info</mat-icon>
                      <span>View Details</span>
                    </button>
                    <button mat-menu-item (click)="changePc(user)">
                      <mat-icon>swap_horiz</mat-icon>
                      <span>Change PC</span>
                    </button>
                    <button mat-menu-item (click)="logoffUser(user)">
                      <mat-icon>logout</mat-icon>
                      <span>Force Logoff</span>
                    </button>
                  </mat-menu>
                </td>
              </ng-container>
              
              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
            </table>
          </div>
          
          <div class="empty-state" *ngIf="onlineUsers().length === 0 && !loading()">
            <mat-icon color="disabled">people_outline</mat-icon>
            <p>No users online</p>
          </div>
          
          <div class="loading-state" *ngIf="loading()">
            <mat-spinner diameter="40"></mat-spinner>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .online-users {
      padding: 20px;
    }
    
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }
    
    h1 {
      margin: 0;
      color: #333;
    }
    
    .actions {
      display: flex;
      gap: 8px;
    }
    
    mat-card {
      padding: 0;
    }
    
    .table-container {
      overflow-x: auto;
    }
    
    table {
      width: 100%;
      min-width: 100%;
    }
    
    .balance-chip {
      font-size: 12px;
    }
    
    .empty-state, .loading-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px;
      color: #666;
    }
    
    .empty-state mat-icon {
      font-size: 48px;
      margin-bottom: 16px;
    }
    
    .loading-state {
      padding: 20px;
    }
    
    @media (max-width: 768px) {
      .header {
        flex-direction: column;
        align-items: flex-start;
        gap: 16px;
      }
      
      .actions {
        width: 100%;
      }
      
      .actions button {
        flex: 1;
      }
    }
  `]
})
export class OnlineUsersComponent implements OnInit {
  private api = inject(ApiService);
  private dialog = inject(MatDialog);
  private authService = inject(AuthService);

  loading = signal<boolean>(true);
  onlineUsers = signal<OnlineUserResponse[]>([]);
  displayedColumns: string[] = ['memberId', 'account', 'memberName', 'machineName', 'areaName', 'onlineStartTime', 'nextCostTimestamp', 'balance', 'cost', 'actions'];

  openActivateDialog(): void {
    const dialogRef = this.dialog.open(ActivateMemberDialogComponent, {
      width: '500px',
      maxWidth: '90vw',
      disableClose: false,
      data: {}
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.success) {
        this.loadOnlineUsers();
      }
    });
  }

  ngOnInit(): void {
    this.loadOnlineUsers();
  }

  loadOnlineUsers(): void {
    this.loading.set(true);
    this.api.getOnlineUsers().subscribe({
      next: (users: OnlineUserResponse[]) => {
        this.onlineUsers.set(users);
        this.loading.set(false);
      },
      error: () => {
        this.onlineUsers.set([]);
        this.loading.set(false);
      }
    });
  }

  refresh(): void {
    this.loadOnlineUsers();
  }

  stopAllCost(): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Stop All Cost',
        message: 'Are you sure you want to stop cost calculation for all online users?',
        confirmText: 'Stop All',
        cancelText: 'Cancel'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loading.set(true);
        this.api.stopAllCost().subscribe({
          next: () => {
            this.snackBar.open('All cost stopped successfully', 'Close', { duration: 3000 });
            this.loading.set(false);
          },
          error: () => {
            this.loading.set(false);
          }
        });
      }
    });
  }

  viewDetails(user: OnlineUserResponse): void {
    // TODO: Implement view details
    console.log('View details for:', user);
  }

  changePc(user: OnlineUserResponse): void {
    // TODO: Implement change PC
    console.log('Change PC for:', user);
  }

  logoffUser(user: OnlineUserResponse): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Force Logoff',
        message: `Are you sure you want to force logoff ${user.memberName} (${user.account})?`,
        confirmText: 'Logoff',
        cancelText: 'Cancel'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const gid = this.authService.getUser()?.gid || 1;
        this.loading.set(true);
        this.api.logoffUser(gid, user.memberId, true, true, false).subscribe({
          next: () => {
            this.snackBar.open(`User ${user.memberName} logged off successfully`, 'Close', { duration: 3000 });
            this.loadOnlineUsers();
          },
          error: () => {
            this.loading.set(false);
          }
        });
      }
    });
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    return new Date(dateString).toLocaleString();
  }

  getBalanceColor(user: OnlineUserResponse): 'primary' | 'accent' | 'warn' {
    const balance = user.baseBalance + user.awardBalance + user.cashBalance;
    if (balance > 100) return 'primary';
    if (balance > 50) return 'accent';
    return 'warn';
  }

  private snackBar = inject(MatSnackBar);
}
