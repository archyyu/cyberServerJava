import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { forkJoin } from 'rxjs';
import { Area, AreaRow, Machine } from '../../../core/models/machine.model';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { ConfirmationDialogComponent } from '../../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { AreaFormDialogComponent } from '../area-form-dialog/area-form-dialog.component';

@Component({
  selector: 'app-area-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
  templateUrl: './area-list.component.html',
  styleUrl: './area-list.component.scss'
})
export class AreaListComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly authService = inject(AuthService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly areas = signal<Area[]>([]);
  readonly machines = signal<Machine[]>([]);
  readonly loading = signal(true);
  readonly loadError = signal<string | null>(null);
  readonly deletingId = signal<number | null>(null);
  readonly searchControl = new FormControl('', { nonNullable: true });

  private readonly searchTerm = toSignal(this.searchControl.valueChanges, { initialValue: '' });

  readonly areaRows = computed<AreaRow[]>(() => {
    const machineCounts = new Map<number, number>();
    this.machines().forEach((machine) => {
      machineCounts.set(machine.areaId, (machineCounts.get(machine.areaId) ?? 0) + 1);
    });
    return this.areas().map((area) => ({
      ...area,
      machineCount: machineCounts.get(area.areaId) ?? 0
    }));
  });

  readonly filteredAreas = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    if (!query) {
      return this.areaRows();
    }
    return this.areaRows().filter((area) =>
      area.areaName.toLowerCase().includes(query) ||
      String(area.areaId).includes(query) ||
      String(area.roomType).includes(query)
    );
  });

  readonly totalActiveMachines = computed(() => this.machines().length);

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    const gid = this.netbarId();
    if (gid === null) {
      this.loading.set(false);
      this.loadError.set('Your session has no valid netbar ID. Please log in again.');
      return;
    }

    this.loading.set(true);
    this.loadError.set(null);
    forkJoin({
      areas: this.api.getAreas(gid),
      machines: this.api.getMachines(gid)
    }).subscribe({
      next: ({ areas, machines }) => {
        this.areas.set(areas);
        this.machines.set(machines);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.areas.set([]);
        this.machines.set([]);
        this.loading.set(false);
        this.loadError.set(this.errorMessage(error, 'Unable to load areas. Please try again.'));
      }
    });
  }

  openCreateDialog(): void {
    this.openAreaDialog();
  }

  openEditDialog(area: Area): void {
    this.openAreaDialog(area);
  }

  deleteArea(area: AreaRow): void {
    const gid = this.netbarId();
    if (gid === null) {
      this.snackBar.open('Your session has expired. Please log in again.', 'Close', { duration: 5000 });
      return;
    }

    this.dialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Delete area?',
        message: `Delete “${area.areaName}”? This cannot be undone. Areas with assigned machines or active sessions cannot be deleted.`,
        confirmText: 'Delete area',
        cancelText: 'Keep area'
      },
      width: '26rem',
      maxWidth: '95vw'
    }).afterClosed().subscribe((confirmed: boolean | undefined) => {
      if (!confirmed) {
        return;
      }

      this.deletingId.set(area.areaId);
      this.api.deleteArea(gid, area.areaId).subscribe({
        next: () => {
          this.deletingId.set(null);
          this.snackBar.open(`Area “${area.areaName}” deleted.`, 'Close', { duration: 3000 });
          this.loadData();
        },
        error: (error: HttpErrorResponse) => {
          this.deletingId.set(null);
          this.snackBar.open(this.errorMessage(error, 'Unable to delete the area.'), 'Close', { duration: 5000 });
        }
      });
    });
  }

  clearSearch(): void {
    this.searchControl.setValue('');
  }

  trackByAreaId(_index: number, area: AreaRow): number {
    return area.areaId;
  }

  private openAreaDialog(area?: Area): void {
    const gid = this.netbarId();
    if (gid === null) {
      this.snackBar.open('Your session has expired. Please log in again.', 'Close', { duration: 5000 });
      return;
    }

    this.dialog.open(AreaFormDialogComponent, {
      data: { gid, area },
      width: '30rem',
      maxWidth: '95vw',
      autoFocus: 'first-tabbable'
    }).afterClosed().subscribe((savedArea: Area | undefined) => {
      if (!savedArea) {
        return;
      }
      this.snackBar.open(
        area ? `Area “${savedArea.areaName}” updated.` : `Area “${savedArea.areaName}” created.`,
        'Close',
        { duration: 3000 }
      );
      this.loadData();
    });
  }

  private netbarId(): number | null {
    const gid = Number(this.authService.getUser()?.gid);
    return Number.isInteger(gid) && gid > 0 ? gid : null;
  }

  private errorMessage(error: HttpErrorResponse, fallback: string): string {
    return typeof error.error?.message === 'string' ? error.error.message : fallback;
  }
}
