import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { MatSnackBar } from '@angular/material/snack-bar';

export interface ChargeMemberData {
  memberId: number;
  memberName: string;
  account: string;
  baseBalance: number;
  awardBalance: number;
  cashBalance: number;
}

export interface ChargeMemberResult {
  success: boolean;
  memberId: number;
  baseAmount: number;
  awardAmount: number;
  cashAmount: number;
}

@Component({
  selector: 'app-charge-member-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    FormsModule
  ],
  template: `
    <h2 mat-dialog-title>
      <mat-icon color="primary">account_balance_wallet</mat-icon>
      Charge Member Balance
    </h2>

    <mat-dialog-content>
      <!-- Member Info Card -->
      <div class="member-info">
        <div class="member-header">
          <mat-icon class="member-avatar">person</mat-icon>
          <div class="member-details">
            <span class="member-name">{{ data.memberName }}</span>
            <span class="member-account">{{ data.account }}</span>
          </div>
        </div>

        <mat-divider></mat-divider>

        <!-- Current Balances -->
        <div class="current-balances">
          <h3>Current Balances</h3>
          <div class="balance-row">
            <span class="balance-label">Base Balance:</span>
            <span class="balance-value base">{{ data.baseBalance / 100 | currency:'RMB ' }}</span>
          </div>
          <div class="balance-row">
            <span class="balance-label">Award Balance:</span>
            <span class="balance-value award">{{ data.awardBalance / 100 | currency:'RMB ' }}</span>
          </div>
          <div class="balance-row">
            <span class="balance-label">Cash Balance:</span>
            <span class="balance-value cash">{{ data.cashBalance / 100 | currency:'RMB ' }}</span>
          </div>
          <mat-divider></mat-divider>
          <div class="balance-row total">
            <span class="balance-label">Total:</span>
            <span class="balance-value">{{ totalCurrent / 100 | currency:'RMB ' }}</span>
          </div>
        </div>
      </div>

      <mat-divider class="section-divider"></mat-divider>

      <!-- Charge Form -->
      <form (ngSubmit)="onSubmit()" class="charge-form">
        <h3>Add Amount</h3>
        <p class="form-hint">Enter the amount to add (in RMB). Leave empty or 0 for no change.</p>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Base Balance</mat-label>
          <input matInput type="number" [(ngModel)]="baseAmount" name="baseAmount"
                 min="0" step="0.01" placeholder="0.00">
          <span matTextPrefix>¥&nbsp;</span>
          <mat-icon matSuffix>account_balance</mat-icon>
          <mat-hint>New: {{ (data.baseBalance + baseAmountInCents) / 100 | currency:'RMB ' }}</mat-hint>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Award Balance</mat-label>
          <input matInput type="number" [(ngModel)]="awardAmount" name="awardAmount"
                 min="0" step="0.01" placeholder="0.00">
          <span matTextPrefix>¥&nbsp;</span>
          <mat-icon matSuffix>card_giftcard</mat-icon>
          <mat-hint>New: {{ (data.awardBalance + awardAmountInCents) / 100 | currency:'RMB ' }}</mat-hint>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Cash Balance</mat-label>
          <input matInput type="number" [(ngModel)]="cashAmount" name="cashAmount"
                 min="0" step="0.01" placeholder="0.00">
          <span matTextPrefix>¥&nbsp;</span>
          <mat-icon matSuffix>payments</mat-icon>
          <mat-hint>New: {{ (data.cashBalance + cashAmountInCents) / 100 | currency:'RMB ' }}</mat-hint>
        </mat-form-field>

        <!-- Summary -->
        <div class="charge-summary" *ngIf="hasAnyAmount">
          <mat-divider></mat-divider>
          <div class="summary-row">
            <span>Total to add:</span>
            <span class="summary-value add">{{ totalToAdd | currency:'RMB ' }}</span>
          </div>
          <div class="summary-row total">
            <span>New total balance:</span>
            <span class="summary-value">{{ newTotal / 100 | currency:'RMB ' }}</span>
          </div>
        </div>
      </form>

      <div class="loading-overlay" *ngIf="loading">
        <mat-spinner diameter="40"></mat-spinner>
      </div>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close [disabled]="loading">
        <mat-icon>close</mat-icon>
        Cancel
      </button>
      <button mat-raised-button color="primary" (click)="onSubmit()"
              [disabled]="!hasAnyAmount || loading">
        <mat-icon>add_card</mat-icon>
        Charge
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .member-info {
      background: #f5f5f5;
      border-radius: 8px;
      padding: 16px;
      margin-bottom: 16px;
    }

    .member-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }

    .member-avatar {
      font-size: 40px;
      width: 40px;
      height: 40px;
      color: #666;
    }

    .member-details {
      display: flex;
      flex-direction: column;
    }

    .member-name {
      font-size: 18px;
      font-weight: 600;
      color: #333;
    }

    .member-account {
      font-size: 14px;
      color: #666;
    }

    .current-balances {
      margin-top: 12px;
    }

    .current-balances h3 {
      margin: 0 0 12px 0;
      font-size: 14px;
      color: #666;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .balance-row {
      display: flex;
      justify-content: space-between;
      padding: 6px 0;
      font-size: 14px;
    }

    .balance-row.total {
      font-weight: 600;
      padding-top: 10px;
    }

    .balance-label {
      color: #666;
    }

    .balance-value {
      font-weight: 500;
    }

    .balance-value.base {
      color: #1976d2;
    }

    .balance-value.award {
      color: #7b1fa2;
    }

    .balance-value.cash {
      color: #388e3c;
    }

    .section-divider {
      margin: 16px 0;
    }

    .charge-form {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .charge-form h3 {
      margin: 0;
      font-size: 14px;
      color: #666;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .form-hint {
      margin: 0 0 8px 0;
      font-size: 12px;
      color: #999;
    }

    .full-width {
      width: 100%;
    }

    .charge-summary {
      margin-top: 8px;
      padding: 12px;
      background: #e8f5e9;
      border-radius: 8px;
    }

    .summary-row {
      display: flex;
      justify-content: space-between;
      padding: 4px 0;
      font-size: 14px;
    }

    .summary-row.total {
      font-weight: 600;
      font-size: 16px;
      padding-top: 8px;
    }

    .summary-value.add {
      color: #388e3c;
    }

    .loading-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      display: flex;
      justify-content: center;
      align-items: center;
      background: rgba(255, 255, 255, 0.8);
      z-index: 10;
    }

    h2 {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    mat-dialog-content {
      position: relative;
      min-width: 400px;
    }
  `]
})
export class ChargeMemberDialogComponent implements OnInit {
  private api = inject(ApiService);
  private dialogRef = inject(MatDialogRef<ChargeMemberDialogComponent>);
  private snackBar = inject(MatSnackBar);
  public data: ChargeMemberData = inject(MAT_DIALOG_DATA);

  // Amounts in RMB (yuan) - user enters these
  baseAmount: number = 0;
  awardAmount: number = 0;
  cashAmount: number = 0;

  loading = false;

  ngOnInit(): void {
    // Dialog data is injected via MAT_DIALOG_DATA
  }

  // Convert RMB for backend
  get baseAmountInCents(): number {
    return Math.round(this.baseAmount);
  }

  get awardAmountInCents(): number {
    return Math.round(this.awardAmount);
  }

  get cashAmountInCents(): number {
    return Math.round(this.cashAmount);
  }

  get totalCurrent(): number {
    return this.data.baseBalance + this.data.awardBalance + this.data.cashBalance;
  }

  get totalToAdd(): number {
    return this.baseAmount + this.awardAmount + this.cashAmount;
  }

  get newTotal(): number {
    return this.totalCurrent + this.baseAmountInCents + this.awardAmountInCents + this.cashAmountInCents;
  }

  get hasAnyAmount(): boolean {
    return this.baseAmount > 0 || this.awardAmount > 0 || this.cashAmount > 0;
  }

  onSubmit(): void {
    if (!this.hasAnyAmount) return;

    this.loading = true;

    const request = {
      baseBalance: this.baseAmountInCents,
      awardBalance: this.awardAmountInCents,
      cashBalance: this.cashAmountInCents
    };

    this.api.chargeMember(this.data.memberId, request).subscribe({
      next: () => {
        this.snackBar.open(
          `Successfully charged ¥${this.totalToAdd.toFixed(2)} to ${this.data.memberName}`,
          'Close',
          { duration: 3000 }
        );
        this.dialogRef.close({
          success: true,
          memberId: this.data.memberId,
          baseAmount: this.baseAmountInCents,
          awardAmount: this.awardAmountInCents,
          cashAmount: this.cashAmountInCents
        } as ChargeMemberResult);
      },
      error: (err) => {
        this.loading = false;
        console.error('Charge failed:', err);
        this.snackBar.open(
          'Failed to charge member: ' + (err.error?.message || err.message || 'Unknown error'),
          'Close',
          { duration: 5000 }
        );
      }
    });
  }
}
