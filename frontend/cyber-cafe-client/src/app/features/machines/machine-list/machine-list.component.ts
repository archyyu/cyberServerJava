import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { Machine, Area } from '../../../core/models/machine.model';

@Component({
  selector: 'app-machine-list',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatChipsModule
  ],
  template: `
    <div class="machine-list">
      <div class="header">
        <h1>Machines</h1>
        <div class="actions">
          <button mat-raised-button color="primary" (click)="refresh()" [disabled]="loading()">
            <mat-icon>refresh</mat-icon>
            Refresh
          </button>
        </div>
      </div>
      
      <mat-card>
        <mat-card-content>
          <h3>Areas</h3>
          <div class="area-chips">
            <mat-chip *ngFor="let area of areas()" [color]="getAreaColor(area)">
              {{ area.areaName }} ({{ getMachineCountByArea(area.areaId) }} machines)
            </mat-chip>
          </div>
          
          <h3 style="margin-top: 20px;">Machine List</h3>
          <div class="table-container">
            <table mat-table [dataSource]="machines()" class="mat-elevation-z8">
              <ng-container matColumnDef="machineID">
                <th mat-header-cell *matHeaderCellDef>ID</th>
                <td mat-cell *matCellDef="let machine">{{ machine.machineID }}</td>
              </ng-container>
              
              <ng-container matColumnDef="machineName">
                <th mat-header-cell *matHeaderCellDef>Name</th>
                <td mat-cell *matCellDef="let machine">{{ machine.machineName }}</td>
              </ng-container>
              
              <ng-container matColumnDef="areaId">
                <th mat-header-cell *matHeaderCellDef>Area ID</th>
                <td mat-cell *matCellDef="let machine">{{ machine.areaId }}</td>
              </ng-container>
              
              <ng-container matColumnDef="areaName">
                <th mat-header-cell *matHeaderCellDef>Area</th>
                <td mat-cell *matCellDef="let machine">{{ getAreaName(machine.areaId) }}</td>
              </ng-container>
              
              <ng-container matColumnDef="ip">
                <th mat-header-cell *matHeaderCellDef>IP Address</th>
                <td mat-cell *matCellDef="let machine">{{ machine.ip || '-' }}</td>
              </ng-container>
              
              <ng-container matColumnDef="mac">
                <th mat-header-cell *matHeaderCellDef>MAC Address</th>
                <td mat-cell *matCellDef="let machine">{{ machine.mac || '-' }}</td>
              </ng-container>
              
              <ng-container matColumnDef="state">
                <th mat-header-cell *matHeaderCellDef>Status</th>
                <td mat-cell *matCellDef="let machine">
                  <mat-chip [color]="machine.state === 1 ? 'primary' : 'warn'">
                    {{ machine.state === 1 ? 'Active' : 'Inactive' }}
                  </mat-chip>
                </td>
              </ng-container>
              
              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
            </table>
          </div>
          
          <div class="empty-state" *ngIf="machines().length === 0 && !loading()">
            <mat-icon color="disabled">computer</mat-icon>
            <p>No machines found</p>
          </div>
          
          <div class="loading-state" *ngIf="loading()">
            <mat-spinner diameter="40"></mat-spinner>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .machine-list {
      padding: 20px;
    }
    
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }
    
    h1, h3 {
      margin: 0;
      color: #333;
    }
    
    mat-card {
      padding: 20px;
    }
    
    .area-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 10px;
    }
    
    .table-container {
      overflow-x: auto;
      margin-top: 20px;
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
export class MachineListComponent implements OnInit {
  private api = inject(ApiService);
  private authService = inject(AuthService);

  loading = signal<boolean>(true);
  machines = signal<Machine[]>([]);
  areas = signal<Area[]>([]);
  displayedColumns: string[] = ['machineID', 'machineName', 'areaId', 'areaName', 'ip', 'mac', 'state'];

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);
    const gid = this.authService.getUser()?.gid || 1;

    // Load machines
    this.api.getMachines(gid).subscribe({
      next: (machines: Machine[]) => {
        this.machines.set(machines);
      },
      error: () => {
        this.machines.set([]);
      }
    });

    // Load areas
    this.api.getAreas(gid).subscribe({
      next: (areas: Area[]) => {
        this.areas.set(areas);
        this.loading.set(false);
      },
      error: () => {
        this.areas.set([]);
        this.loading.set(false);
      }
    });
  }

  refresh(): void {
    this.loadData();
  }

  getAreaName(areaId: number): string {
    const area = this.areas().find(a => a.areaId === areaId);
    return area ? area.areaName : 'Unknown';
  }

  getMachineCountByArea(areaId: number): number {
    return this.machines().filter(m => m.areaId === areaId).length;
  }

  getAreaColor(area: Area): 'primary' | 'accent' | 'warn' | 'basic' {
    const count = this.getMachineCountByArea(area.areaId);
    if (count > 10) return 'primary';
    if (count > 5) return 'accent';
    if (count === 0) return 'warn';
    return 'basic';
  }
}
