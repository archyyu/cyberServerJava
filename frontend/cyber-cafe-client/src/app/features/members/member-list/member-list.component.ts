import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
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
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { MemberResponse } from '../../../core/models/member.model';
import { ConfirmationDialogComponent } from '../../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { ChargeMemberDialogComponent, ChargeMemberData } from '../../../shared/components/charge-member-dialog/charge-member-dialog.component';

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
          <form [formGroup]="searchForm">
            <mat-form-field appearance="outline" class="search-field">
              <mat-label>Search</mat-label>
              <input matInput formControlName="search" placeholder="Search members...">
              <mat-icon matSuffix>search</mat-icon>
            </mat-form-field>
          </form>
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
                    {{ (member.baseBalance + member.awardBalance + member.cashBalance)/100 | currency:'RMB ' }}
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
                    <button mat-menu-item [routerLink]="['/members/edit', member.memberId]">
                      <mat-icon>edit</mat-icon>
                      <span>Edit</span>
                    </button>
                    <button mat-menu-item (click)="chargeBalance(member)">
                      <mat-icon>account_balance_wallet</mat-icon>
                      <span>Charge</span>
                    </button>
                    <button mat-menu-item (click)="activateMember(member)" [disabled]="member.onlineState === 1">
                      <mat-icon>play_arrow</mat-icon>
                      <span>Activate</span>
                    </button>
                    <button mat-menu-item (click)="logoffMember(member)" *ngIf="member.onlineState === 1">
                      <mat-icon>logout</mat-icon>
                      <span>Force Logoff</span>
                    </button>
                    <button mat-menu-item (click)="deleteMember(member)" *ngIf="member.onlineState === 0">
                      <mat-icon>delete</mat-icon>
                      <span>Delete</span>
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
export class MemberListComponent implements OnInit, OnDestroy {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private authService = inject(AuthService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);
  private destroy$ = new Subject<void>();

  loading = signal<boolean>(true);
  members = signal<MemberResponse[]>([]);
  displayedColumns: string[] = ['memberId', 'account', 'memberName', 'phone', 'balance', 'onlineStatus', 'actions'];
  searchForm: FormGroup;
  deletingId = signal<number | null>(null);

  constructor() {
    this.searchForm = this.fb.group({
      search: ['']
    });
  }

  ngOnInit(): void {
    this.loadMembers();
    
    // Setup search with debounce
    this.searchForm.get('search')?.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe((query: string) => {
      this.loadMembers(query);
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadMembers(query?: string): void {
    this.loading.set(true);
    this.api.getMembers(query).subscribe({
      next: (members: MemberResponse[]) => {
        this.members.set(members);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load members:', err);
        this.members.set([]);
        this.loading.set(false);
      }
    });
  }

  editMember(member: MemberResponse): void {
    this.router.navigate(['/members/edit', member.memberId]);
  }

  deleteMember(member: MemberResponse): void {
    const gid = this.authService.getUser()?.gid || 1;

    this.dialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Delete member?',
        message: `Delete "${member.memberName}" (${member.account})? This cannot be undone.`,
        confirmText: 'Delete member',
        cancelText: 'Keep member'
      },
      width: '26rem',
      maxWidth: '95vw'
    }).afterClosed().subscribe((confirmed: boolean | undefined) => {
      if (!confirmed) {
        return;
      }

      this.deletingId.set(member.memberId);
      // Note: Backend doesn't have delete member endpoint yet
      // For now, we'll just show a message
      this.deletingId.set(null);
      this.snackBar.open(
        'Member deletion is not yet implemented on the server.',
        'Close',
        { duration: 5000 }
      );
    });
  }

  chargeBalance(member: MemberResponse): void {
    const dialogData: ChargeMemberData = {
      memberId: member.memberId,
      memberName: member.memberName,
      account: member.account,
      baseBalance: member.baseBalance,
      awardBalance: member.awardBalance,
      cashBalance: member.cashBalance
    };

    const dialogRef = this.dialog.open(ChargeMemberDialogComponent, {
      width: '500px',
      maxWidth: '95vw',
      data: dialogData
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.success) {
        // Refresh the member list to show updated balances
        this.loadMembers(this.searchForm.get('search')?.value);
      }
    });
  }

  activateMember(member: MemberResponse): void {
    const gid = this.authService.getUser()?.gid || 1;
    // TODO: Implement activate member dialog
    this.snackBar.open(
      'Activate member functionality coming soon',
      'Close',
      { duration: 3000 }
    );
  }

  logoffMember(member: MemberResponse): void {
    const gid = this.authService.getUser()?.gid || 1;
    // TODO: Implement force logoff
    this.snackBar.open(
      'Force logoff functionality coming soon',
      'Close',
      { duration: 3000 }
    );
  }

  getBalanceColor(member: MemberResponse): 'primary' | 'accent' | 'warn' {
    const balance = member.baseBalance + member.awardBalance + member.cashBalance;
    if (balance > 100) return 'primary';
    if (balance > 50) return 'accent';
    return 'warn';
  }
}
