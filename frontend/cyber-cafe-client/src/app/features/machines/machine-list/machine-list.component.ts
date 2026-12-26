import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { HttpErrorResponse } from '@angular/common/http';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { Machine, Area } from '../../../core/models/machine.model';
import { ConfirmationDialogComponent } from '../../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { MachineFormDialogComponent } from '../machine-form-dialog/machine-form-dialog.component';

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
    MatChipsModule,
    MatTooltipModule
  ],
  templateUrl: './machine-list.component.html',
  styleUrl: './machine-list.component.scss'
})
export class MachineListComponent implements OnInit {
  private api = inject(ApiService);
  private authService = inject(AuthService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  loading = signal<boolean>(true);
  machines = signal<Machine[]>([]);
  areas = signal<Area[]>([]);
  deletingId = signal<number | null>(null);
  displayedColumns: string[] = ['machineID', 'machineName', 'areaName', 'ip', 'mac', 'state', 'actions'];

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);
    const gid = this.authService.getUser()?.gid || 1;

    // Load all machines (including inactive ones)
    this.api.getAllMachines(gid).subscribe({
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

  openCreateDialog(): void {
    const gid = this.authService.getUser()?.gid || 1;
    this.dialog.open(MachineFormDialogComponent, {
      data: { gid, areas: this.areas() },
      width: '40rem',
      maxWidth: '95vw',
      autoFocus: 'first-tabbable'
    }).afterClosed().subscribe((savedMachine: Machine | undefined) => {
      if (!savedMachine) {
        return;
      }
      this.snackBar.open(
        `Machine "${savedMachine.machineName}" created.`,
        'Close',
        { duration: 3000 }
      );
      this.loadData();
    });
  }

  openEditDialog(machine: Machine): void {
    const gid = this.authService.getUser()?.gid || 1;
    this.dialog.open(MachineFormDialogComponent, {
      data: { gid, machine, areas: this.areas() },
      width: '40rem',
      maxWidth: '95vw',
      autoFocus: 'first-tabbable'
    }).afterClosed().subscribe((savedMachine: Machine | undefined) => {
      if (!savedMachine) {
        return;
      }
      this.snackBar.open(
        `Machine "${savedMachine.machineName}" updated.`,
        'Close',
        { duration: 3000 }
      );
      this.loadData();
    });
  }

  deleteMachine(machine: Machine): void {
    const gid = this.authService.getUser()?.gid || 1;

    this.dialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Delete machine?',
        message: `Delete "${machine.machineName}"? This cannot be undone.`,
        confirmText: 'Delete machine',
        cancelText: 'Keep machine'
      },
      width: '26rem',
      maxWidth: '95vw'
    }).afterClosed().subscribe((confirmed: boolean | undefined) => {
      if (!confirmed) {
        return;
      }

      this.deletingId.set(machine.machineID);
      this.api.deleteMachine(gid, machine.machineID).subscribe({
        next: () => {
          this.deletingId.set(null);
          this.snackBar.open(`Machine "${machine.machineName}" deleted.`, 'Close', { duration: 3000 });
          this.loadData();
        },
        error: (error: HttpErrorResponse) => {
          this.deletingId.set(null);
          this.snackBar.open(
            error.error?.message || 'Unable to delete the machine.',
            'Close',
            { duration: 5000 }
          );
        }
      });
    });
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

  trackByMachineId(_index: number, machine: Machine): number {
    return machine.machineID;
  }
}
