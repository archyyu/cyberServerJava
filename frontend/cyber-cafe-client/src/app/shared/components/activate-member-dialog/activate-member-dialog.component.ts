import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { MatSnackBar } from '@angular/material/snack-bar';

export interface ActivateMemberData {
  members: any[];
  areas: any[];
  machines: any[];
}

export interface ActivateMemberResult {
  memberId: number;
  areaId: number;
  machineName: string;
  durationId?: number;
  periodId?: number;
}

@Component({
  selector: 'app-activate-member-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    FormsModule
  ],
  template: `
    <h2 mat-dialog-title>
      <mat-icon color="primary">person_add</mat-icon>
      Activate Member
    </h2>
    
    <mat-dialog-content>
      <form (ngSubmit)="onSubmit()" class="activate-form">
        <!-- Member Search -->
        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Search Member</mat-label>
          <input matInput [(ngModel)]="memberSearchQuery" name="memberSearch" placeholder="Type to search members...">
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>

        <!-- Member Selection -->
        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Member</mat-label>
          <mat-select [(ngModel)]="selectedMemberId" name="member" required>
            <mat-option *ngFor="let member of filteredMembers" [value]="member.memberId">
              {{ member.memberName }} ({{ member.account }})
            </mat-option>
          </mat-select>
          <mat-icon matSuffix>person</mat-icon>
          <mat-hint *ngIf="members.length === 0">No members found. Please add members first.</mat-hint>
          <mat-hint *ngIf="members.length > 0 && filteredMembers.length === 0">No members match your search</mat-hint>
        </mat-form-field>

        <!-- Area Selection -->
        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Area</mat-label>
          <mat-select [(ngModel)]="selectedAreaId" name="area" required (selectionChange)="onAreaChange()">
            <mat-option *ngFor="let area of areas" [value]="area.areaId">
              {{ area.areaName }}
            </mat-option>
          </mat-select>
          <mat-icon matSuffix>location_on</mat-icon>
        </mat-form-field>

        <!-- Machine Selection -->
        <mat-form-field appearance="fill" class="full-width">
          <mat-label>Machine</mat-label>
          <mat-select [(ngModel)]="selectedMachineName" name="machine" required>
            <mat-option *ngFor="let machine of filteredMachines" [value]="machine.machineName">
              {{ machine.machineName }} (Area: {{ machine.areaName }})
            </mat-option>
          </mat-select>
          <mat-icon matSuffix>computer</mat-icon>
        </mat-form-field>

        <!-- Optional: Duration/Period selection could be added here -->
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
      <button mat-raised-button color="primary" (click)="onSubmit()" [disabled]="!isValid() || loading">
        <mat-icon>check</mat-icon>
        Activate
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .activate-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding-top: 16px;
    }

    .full-width {
      width: 100%;
    }

    mat-form-field {
      width: 100%;
    }

    mat-icon {
      color: #666;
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
      background: rgba(255, 255, 255, 0.7);
    }

    h2 {
      display: flex;
      align-items: center;
      gap: 8px;
    }
  `]
})
export class ActivateMemberDialogComponent implements OnInit {
  private api = inject(ApiService);
  private authService = inject(AuthService);
  private dialogRef = inject(MatDialogRef<ActivateMemberDialogComponent>);
  private snackBar = inject(MatSnackBar);

  // Input data
  members: any[] = [];
  areas: any[] = [];
  allMachines: any[] = [];
  
  // Selected values
  selectedMemberId: number | null = null;
  selectedAreaId: number | null = null;
  selectedMachineName: string | null = null;

  loading = false;
  memberSearchQuery = '';

  // Computed filtered machines based on selected area
  filteredMachines: any[] = [];
  
  // Filtered members based on search
  get filteredMembers(): any[] {
    if (!this.memberSearchQuery) {
      return this.members;
    }
    const query = this.memberSearchQuery.toLowerCase();
    return this.members.filter(member => 
      member.memberName?.toLowerCase().includes(query) ||
      member.account?.toLowerCase().includes(query)
    );
  }

  ngOnInit(): void {
    this.loadData();
  }

  private loadData(): void {
    this.loading = true;

    // Load members
    this.api.getMembers().subscribe({
      next: (members: any[]) => {
        this.members = members;
      },
      error: (err) => {
        console.error('Failed to load members:', err);
        this.members = [];
      }
    });

    const gid = this.authService.getUser()?.gid || 1;

    // Load areas
    this.api.getAreas(gid).subscribe({
      next: (areas: any[]) => {
        this.areas = areas;
      },
      error: (err) => {
        console.error('Failed to load areas:', err);
        this.areas = [];
      }
    });

    // Load all machines
    this.api.getAllMachines(gid).subscribe({
      next: (machines: any[]) => {
        this.allMachines = machines;
        this.filteredMachines = machines;
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load machines:', err);
        this.allMachines = [];
        this.filteredMachines = [];
        this.loading = false;
      }
    });
  }

  onAreaChange(): void {
    if (this.selectedAreaId) {
      this.filteredMachines = this.allMachines.filter(m => m.areaId === this.selectedAreaId);
    } else {
      this.filteredMachines = this.allMachines;
    }
    // Reset machine selection when area changes
    this.selectedMachineName = null;
  }

  isValid(): boolean {
    return !!this.selectedMemberId && !!this.selectedAreaId && !!this.selectedMachineName;
  }

  onSubmit(): void {
    if (!this.isValid()) return;

    this.loading = true;
    
    const gid = this.authService.getUser()?.gid || 1;
    const request = {
      gid,
      memberId: this.selectedMemberId,
      areaId: this.selectedAreaId,
      machineName: this.selectedMachineName
    };

    this.api.activateMember(request).subscribe({
      next: () => {
        this.snackBar.open('Member activated successfully!', 'Close', { duration: 3000 });
        this.dialogRef.close({ success: true, ...request });
      },
      error: (err) => {
        this.loading = false;
        this.snackBar.open('Failed to activate member: ' + (err.message || err.error?.message || 'Unknown error'), 'Close', { duration: 5000 });
      }
    });
  }
}
