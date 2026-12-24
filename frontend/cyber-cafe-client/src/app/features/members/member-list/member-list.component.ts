import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { MemberResponse } from '../../../core/models/member.model';

@Component({
  selector: 'app-member-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatMenuModule
  ],
  template: `
    <div class="member-list">
      <div class="header">
        <h1>Members</h1>
        <div class="actions">
          <mat-form-field appearance="outline" class="search-field">
            <mat-label>Search</mat-label>
            <input matInput formControlName="search" placeholder="Search members..." (input)="onSearch()">
            <mat-icon matSuffix>search</mat-icon>
          </mat-form-field>
          <button mat-raised-button color="primary" [routerLink]="['/members/add']">
            <mat-icon>add</mat-icon>
            Add Member
          </button>
        </div>
      </div>
      
      <mat-card>
        <mat-card-content>
          <div class="table-container">
            <table mat-table [dataSource]="members()" class="mat-elevation-z8">
              <ng-container matColumnDef="memberId">
                <th mat-header-cell *matHeaderCellDef>ID</th>
                <td mat-cell *matCellDef="let member">{{ member.memberId }}</td>
              </ng-container>
              
              <ng-container matColumnDef="account">
                <th mat-header-cell *matHeaderCellDef>Account</th>
                <td mat-cell *matCellDef="let member">{{ member.account }}</td>
              </ng-container>
              
              <ng-container matColumnDef="memberName">
                <th mat-header-cell *matHeaderCellDef>Name</th>
                <td mat-cell *matCellDef="let member">{{ member.memberName }}</td>
              </ng-container>
              
              <ng-container matColumnDef="phone">
                <th mat-header-cell *matHeaderCellDef>Phone</th>
                <td mat-cell *matCellDef="let member">{{ member.phone || '-' }}</td>
              </ng-container>
              
              <ng-container matColumnDef="balance">
                <th mat-header-cell *matHeaderCellDef>Balance</th>
                <td mat-cell *matCellDef="let member">
                  <mat-chip class="balance-chip" [color]="getBalanceColor(member)">
                    {{ member.baseBalance + member.awardBalance + member.cashBalance | currency:'RMB ' }}
                  </mat-chip>
                </td>
              </ng-container>
              
              <ng-container matColumnDef="onlineStatus">
                <th mat-header-cell *matHeaderCellDef>Online Status</th>
                <td mat-cell *matCellDef="let member">
                  <mat-chip [color]="member.onlineState === 1 ? 'primary' : 'basic'">
                    {{ member.onlineState === 1 ? 'Online' : 'Offline' }}
                  </mat-chip>
                </td>
              </ng-container>
              
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Actions</th>
                <td mat-cell *matCellDef="let member">
                  <button mat-icon-button [matMenuTriggerFor]="menu">
                    <mat-icon>more_vert</mat-icon>
                  </button>
                  <mat-menu #menu="matMenu">
                    <button mat-menu-item [routerLink]="['/members', member.memberId]">
                      <mat-icon>info</mat-icon>
                      <span>View</span>
                    </button>
                    <button mat-menu-item [routerLink]="['/members/edit', member.memberId]">
                      <mat-icon>edit</mat-icon>
                      <span>Edit</span>
                    </button>
                    <button mat-menu-item (click)="chargeBalance(member)">
                      <mat-icon>account_balance_wallet</mat-icon>
                      <span>Charge</span>
                    </button>
                    <button mat-menu-item (click)="activateMember(member)">
                      <mat-icon>play_arrow</mat-icon>
                      <span>Activate</span>
                    </button>
                    <button mat-menu-item (click)="logoffMember(member)" *ngIf="member.onlineState === 1">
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
          
          <div class="empty-state" *ngIf="members().length === 0 && !loading()">
            <mat-icon color="disabled">person_outline</mat-icon>
            <p>No members found</p>
          </div>
          
          <div class="loading-state" *ngIf="loading()">
            <mat-spinner diameter="40"></mat-spinner>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .member-list {
      padding: 20px;
    }
    
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      flex-wrap: wrap;
      gap: 16px;
    }
    
    h1 {
      margin: 0;
      color: #333;
    }
    
    .actions {
      display: flex;
      gap: 8px;
      align-items: center;
    }
    
    .search-field {
      min-width: 200px;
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
        align-items: stretch;
      }
      
      .actions {
        flex-direction: column;
      }
      
      .search-field {
        width: 100%;
      }
    }
  `]
})
export class MemberListComponent implements OnInit {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private authService = inject(AuthService);

  loading = signal<boolean>(true);
  members = signal<MemberResponse[]>([]);
  displayedColumns: string[] = ['memberId', 'account', 'memberName', 'phone', 'balance', 'onlineStatus', 'actions'];
  searchForm: FormGroup;

  constructor() {
    this.searchForm = this.fb.group({
      search: ['']
    });
  }

  ngOnInit(): void {
    this.loadMembers();
  }

  loadMembers(query?: string): void {
    this.loading.set(true);
    this.api.getMembers(query).subscribe({
      next: (members: MemberResponse[]) => {
        this.members.set(members);
        this.loading.set(false);
      },
      error: () => {
        this.members.set([]);
        this.loading.set(false);
      }
    });
  }

  onSearch(): void {
    const query = this.searchForm.get('search')?.value;
    this.loadMembers(query);
  }

  chargeBalance(member: MemberResponse): void {
    // TODO: Implement charge balance dialog
    console.log('Charge balance for:', member);
  }

  activateMember(member: MemberResponse): void {
    const gid = this.authService.getUser()?.gid || 1;
    // TODO: Implement activate member dialog
    console.log('Activate member:', member);
  }

  logoffMember(member: MemberResponse): void {
    const gid = this.authService.getUser()?.gid || 1;
    // TODO: Implement force logoff
    console.log('Force logoff:', member);
  }

  getBalanceColor(member: MemberResponse): 'primary' | 'accent' | 'warn' {
    const balance = member.baseBalance + member.awardBalance + member.cashBalance;
    if (balance > 100) return 'primary';
    if (balance > 50) return 'accent';
    return 'warn';
  }
}
