import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-billing-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatProgressSpinnerModule,
    MatChipsModule
  ],
  template: `
    <div class="billing-list">
      <div class="header">
        <h1>Billing Records</h1>
        <div class="actions">
          <mat-form-field appearance="outline">
            <mat-label>Date</mat-label>
            <input matInput [matDatepicker]="picker" placeholder="Select date">
            <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
            <mat-datepicker #picker></mat-datepicker>
          </mat-form-field>
          <button mat-raised-button color="primary" (click)="refresh()" [disabled]="loading()">
            <mat-icon>refresh</mat-icon>
            Refresh
          </button>
        </div>
      </div>
      
      <mat-card>
        <mat-card-content>
          <div class="summary" *ngIf="!loading()">
            <mat-chip color="primary" selected>
              <strong>Total Records:</strong> {{ billingRecords().length }}
            </mat-chip>
            <mat-chip color="accent" selected>
              <strong>Total Cost:</strong> {{ getTotalCost() | currency:'RMB ' }}
            </mat-chip>
          </div>
          
          <div class="table-container">
            <table mat-table [dataSource]="billingRecords()" class="mat-elevation-z8">
              <ng-container matColumnDef="billingID">
                <th mat-header-cell *matHeaderCellDef>ID</th>
                <td mat-cell *matCellDef="let record">{{ record.billingID }}</td>
              </ng-container>
              
              <ng-container matColumnDef="memberID">
                <th mat-header-cell *matHeaderCellDef>Member ID</th>
                <td mat-cell *matCellDef="let record">{{ record.memberID }}</td>
              </ng-container>
              
              <ng-container matColumnDef="currentCostBase">
                <th mat-header-cell *matHeaderCellDef>Base Cost</th>
                <td mat-cell *matCellDef="let record">{{ record.currentCostBase | currency:'RMB ' }}</td>
              </ng-container>
              
              <ng-container matColumnDef="currentCostAward">
                <th mat-header-cell *matHeaderCellDef>Award Cost</th>
                <td mat-cell *matCellDef="let record">{{ record.currentCostAward | currency:'RMB ' }}</td>
              </ng-container>
              
              <ng-container matColumnDef="currentCostTemp">
                <th mat-header-cell *matHeaderCellDef>Temp Cost</th>
                <td mat-cell *matCellDef="let record">{{ record.currentCostTemp | currency:'RMB ' }}</td>
              </ng-container>
              
              <ng-container matColumnDef="currentCostTimestamp">
                <th mat-header-cell *matHeaderCellDef>Timestamp</th>
                <td mat-cell *matCellDef="let record">{{ formatDate(record.currentCostTimestamp) }}</td>
              </ng-container>
              
              <ng-container matColumnDef="ruleType">
                <th mat-header-cell *matHeaderCellDef>Rule Type</th>
                <td mat-cell *matCellDef="let record">
                  <mat-chip>
                    {{ getRuleTypeName(record.ruleType) }}
                  </mat-chip>
                </td>
              </ng-container>
              
              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
            </table>
          </div>
          
          <div class="empty-state" *ngIf="billingRecords().length === 0 && !loading()">
            <mat-icon color="disabled">receipt</mat-icon>
            <p>No billing records found</p>
          </div>
          
          <div class="loading-state" *ngIf="loading()">
            <mat-spinner diameter="40"></mat-spinner>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .billing-list {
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
    
    mat-card {
      padding: 0;
    }
    
    .summary {
      display: flex;
      gap: 16px;
      padding: 16px;
      border-bottom: 1px solid #e0e0e0;
    }
    
    .table-container {
      overflow-x: auto;
    }
    
    table {
      width: 100%;
      min-width: 100%;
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
  `]
})
export class BillingListComponent implements OnInit {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);

  loading = signal<boolean>(true);
  billingRecords = signal<any[]>([]);
  displayedColumns: string[] = ['billingID', 'memberID', 'currentCostBase', 'currentCostAward', 'currentCostTemp', 'currentCostTimestamp', 'ruleType'];
  filterForm: FormGroup;

  constructor() {
    this.filterForm = this.fb.group({
      date: [null]
    });
  }

  ngOnInit(): void {
    this.loadBillingRecords();
  }

  loadBillingRecords(): void {
    this.loading.set(true);
    // TODO: Implement actual API call for billing records
    // For now, using a mock implementation
    setTimeout(() => {
      this.billingRecords.set([]);
      this.loading.set(false);
    }, 500);
  }

  refresh(): void {
    this.loadBillingRecords();
  }

  getTotalCost(): number {
    return this.billingRecords().reduce((sum, record) => {
      return sum + (record.currentCostBase || 0) + (record.currentCostAward || 0) + (record.currentCostTemp || 0);
    }, 0);
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    return new Date(dateString).toLocaleString();
  }

  getRuleTypeName(ruleType: number): string {
    switch (ruleType) {
      case 1: return 'Week';
      case 2: return 'Period';
      case 3: return 'Duration';
      default: return 'Unknown';
    }
  }
}
