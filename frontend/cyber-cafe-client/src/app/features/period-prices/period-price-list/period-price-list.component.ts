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
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTableModule } from '@angular/material/table';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { ApiService } from '../../../core/services/api.service';
import { PeriodPriceResponse } from '../../../core/models/period-price.model';
import { Area } from '../../../core/models/machine.model';
import { MemberType } from '../../../core/models/member-type.model';
import { ConfirmationDialogComponent } from '../../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { PeriodPriceFormDialogComponent } from '../period-price-form-dialog/period-price-form-dialog.component';

@Component({
  selector: 'app-period-price-list',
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
    MatTooltipModule,
    MatTableModule,
    MatSelectModule
  ],
  templateUrl: './period-price-list.component.html',
  styleUrl: './period-price-list.component.scss'
})
export class PeriodPriceListComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly authService = inject(AuthService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly periodPrices = signal<PeriodPriceResponse[]>([]);
  readonly areas = signal<Area[]>([]);
  readonly memberTypes = signal<MemberType[]>([]);
  readonly loading = signal(true);
  readonly loadError = signal<string | null>(null);
  readonly deletingId = signal<number | null>(null);
  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly areaFilterControl = new FormControl('', { nonNullable: true });
  readonly memberTypeFilterControl = new FormControl('', { nonNullable: true });

  private readonly searchTerm = toSignal(this.searchControl.valueChanges, { initialValue: '' });
  private readonly areaFilter = toSignal(this.areaFilterControl.valueChanges, { initialValue: '' });
  private readonly memberTypeFilter = toSignal(this.memberTypeFilterControl.valueChanges, { initialValue: '' });

  readonly displayedColumns: string[] = ['ruleId', 'areaName', 'memberTypeName', 'timeRange', 'price', 'periodTime', 'byType', 'typeFlag', 'actions'];

  readonly filteredPeriodPrices = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const areaFilter = this.areaFilter().trim();
    const memberTypeFilter = this.memberTypeFilter().trim();
    
    let result = this.periodPrices();
    
    if (areaFilter) {
      result = result.filter(pp => String(pp.areaId) === areaFilter);
    }
    
    if (memberTypeFilter) {
      result = result.filter(pp => String(pp.memberType) === memberTypeFilter);
    }
    
    if (query) {
      result = result.filter((pp) =>
        String(pp.ruleId).includes(query) ||
        String(pp.areaId).includes(query) ||
        String(pp.memberType).includes(query) ||
        String(pp.price).includes(query) ||
        String(pp.periodTime).includes(query) ||
        String(pp.byType).includes(query) ||
        String(pp.typeFlag).includes(query) ||
        this.formatTime(pp.startTime).toLowerCase().includes(query) ||
        this.formatTime(pp.endTime).toLowerCase().includes(query)
      );
    }
    
    return result;
  });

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
      periodPrices: this.api.getPeriodPrices(gid),
      areas: this.api.getAreas(gid),
      memberTypes: this.api.getMemberTypes(gid)
    }).subscribe({
      next: ({ periodPrices, areas, memberTypes }) => {
        this.periodPrices.set(periodPrices);
        this.areas.set(areas);
        this.memberTypes.set(memberTypes);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.periodPrices.set([]);
        this.areas.set([]);
        this.memberTypes.set([]);
        this.loading.set(false);
        this.loadError.set(this.errorMessage(error, 'Unable to load period prices. Please try again.'));
      }
    });
  }

  openCreateDialog(): void {
    this.openPeriodPriceDialog();
  }

  openEditDialog(periodPrice: PeriodPriceResponse): void {
    this.openPeriodPriceDialog(periodPrice);
  }

  deletePeriodPrice(periodPrice: PeriodPriceResponse): void {
    const gid = this.netbarId();
    if (gid === null) {
      this.snackBar.open('Your session has expired. Please log in again.', 'Close', { duration: 5000 });
      return;
    }

    const areaName = this.getAreaName(periodPrice.areaId);
    const memberTypeName = this.getMemberTypeName(periodPrice.memberType);

    this.dialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Delete period price?',
        message: `Delete period price for ${areaName} - ${memberTypeName} (${this.formatTime(periodPrice.startTime)} - ${this.formatTime(periodPrice.endTime)})? This cannot be undone.`,
        confirmText: 'Delete price',
        cancelText: 'Keep price'
      },
      width: '28rem',
      maxWidth: '95vw'
    }).afterClosed().subscribe((confirmed: boolean | undefined) => {
      if (!confirmed) {
        return;
      }

      this.deletingId.set(periodPrice.ruleId);
      this.api.deletePeriodPrice(gid, periodPrice.ruleId).subscribe({
        next: () => {
          this.deletingId.set(null);
          this.snackBar.open(`Period price deleted.`, 'Close', { duration: 3000 });
          this.loadData();
        },
        error: (error: HttpErrorResponse) => {
          this.deletingId.set(null);
          this.snackBar.open(this.errorMessage(error, 'Unable to delete the period price.'), 'Close', { duration: 5000 });
        }
      });
    });
  }

  clearSearch(): void {
    this.searchControl.setValue('');
  }

  clearAreaFilter(): void {
    this.areaFilterControl.setValue('');
  }

  clearMemberTypeFilter(): void {
    this.memberTypeFilterControl.setValue('');
  }

  trackByRuleId(_index: number, pp: PeriodPriceResponse): number {
    return pp.ruleId;
  }

  getAreaName(areaId: number): string {
    const area = this.areas().find(a => a.areaId === areaId);
    return area ? area.areaName : 'Unknown';
  }

  getMemberTypeName(memberTypeId: number): string {
    const memberType = this.memberTypes().find(mt => mt.typeId === memberTypeId);
    return memberType ? memberType.typeName : 'Unknown';
  }

  formatTime(hour: number): string {
    const hours = Math.floor(hour);
    const minutes = Math.round((hour - hours) * 60);
    const paddedHours = hours.toString().padStart(2, '0');
    const paddedMinutes = minutes.toString().padStart(2, '0');
    return `${paddedHours}:${paddedMinutes}`;
  }

  private openPeriodPriceDialog(periodPrice?: PeriodPriceResponse): void {
    const gid = this.netbarId();
    if (gid === null) {
      this.snackBar.open('Your session has expired. Please log in again.', 'Close', { duration: 5000 });
      return;
    }

    this.dialog.open(PeriodPriceFormDialogComponent, {
      data: { 
        gid, 
        periodPrice,
        areas: this.areas(),
        memberTypes: this.memberTypes()
      },
      width: '42rem',
      maxWidth: '95vw',
      autoFocus: 'first-tabbable'
    }).afterClosed().subscribe((savedPrice: PeriodPriceResponse | undefined) => {
      if (!savedPrice) {
        return;
      }
      this.snackBar.open(
        periodPrice ? `Period price updated.` : `Period price created.`,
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
