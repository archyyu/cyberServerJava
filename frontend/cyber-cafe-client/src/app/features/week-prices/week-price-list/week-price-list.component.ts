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
import { WeekPriceResponse } from '../../../core/models/week-price.model';
import { Area } from '../../../core/models/machine.model';
import { MemberType } from '../../../core/models/member-type.model';
import { ConfirmationDialogComponent } from '../../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { WeekPriceFormDialogComponent } from '../week-price-form-dialog/week-price-form-dialog.component';

@Component({
  selector: 'app-week-price-list',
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
  templateUrl: './week-price-list.component.html',
  styleUrl: './week-price-list.component.scss'
})
export class WeekPriceListComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly authService = inject(AuthService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly weekPrices = signal<WeekPriceResponse[]>([]);
  readonly areas = signal<Area[]>([]);
  readonly memberTypes = signal<any[]>([]);
  readonly loading = signal(true);
  readonly loadError = signal<string | null>(null);
  readonly deletingId = signal<number | null>(null);
  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly areaFilterControl = new FormControl('', { nonNullable: true });
  readonly memberTypeFilterControl = new FormControl('', { nonNullable: true });

  private readonly searchTerm = toSignal(this.searchControl.valueChanges, { initialValue: '' });
  private readonly areaFilter = toSignal(this.areaFilterControl.valueChanges, { initialValue: '' });
  private readonly memberTypeFilter = toSignal(this.memberTypeFilterControl.valueChanges, { initialValue: '' });

  readonly displayedColumns: string[] = ['ruleId', 'areaName', 'memberTypeName', 'ignoreTime', 'startPrice', 'minCostPrice', 'price', 'actions'];

  readonly filteredWeekPrices = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const areaFilter = this.areaFilter().trim();
    const memberTypeFilter = this.memberTypeFilter().trim();
    
    let result = this.weekPrices();
    
    if (areaFilter) {
      result = result.filter(wp => String(wp.areaId) === areaFilter);
    }
    
    if (memberTypeFilter) {
      result = result.filter(wp => String(wp.memberType) === memberTypeFilter);
    }
    
    if (query) {
      result = result.filter((wp) =>
        String(wp.ruleId).includes(query) ||
        String(wp.areaId).includes(query) ||
        String(wp.memberType).includes(query) ||
        String(wp.ignoreTime).includes(query) ||
        String(wp.startPrice).includes(query) ||
        String(wp.minCostPrice).includes(query) ||
        wp.price.toLowerCase().includes(query)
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
      weekPrices: this.api.getWeekPrices(gid),
      areas: this.api.getAreas(gid),
      memberTypes: this.api.getMemberTypes(gid)
    }).subscribe({
      next: ({ weekPrices, areas, memberTypes }) => {
        this.weekPrices.set(weekPrices);
        this.areas.set(areas);
        this.memberTypes.set(memberTypes);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.weekPrices.set([]);
        this.areas.set([]);
        this.memberTypes.set([]);
        this.loading.set(false);
        this.loadError.set(this.errorMessage(error, 'Unable to load week prices. Please try again.'));
      }
    });
  }

  openCreateDialog(): void {
    this.openWeekPriceDialog();
  }

  openEditDialog(weekPrice: WeekPriceResponse): void {
    this.openWeekPriceDialog(weekPrice);
  }

  deleteWeekPrice(weekPrice: WeekPriceResponse): void {
    const gid = this.netbarId();
    if (gid === null) {
      this.snackBar.open('Your session has expired. Please log in again.', 'Close', { duration: 5000 });
      return;
    }

    const areaName = this.getAreaName(weekPrice.areaId);
    const memberTypeName = this.getMemberTypeName(weekPrice.memberType);

    this.dialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Delete week price?',
        message: `Delete week price for ${areaName} - ${memberTypeName}? This cannot be undone.`,
        confirmText: 'Delete price',
        cancelText: 'Keep price'
      },
      width: '26rem',
      maxWidth: '95vw'
    }).afterClosed().subscribe((confirmed: boolean | undefined) => {
      if (!confirmed) {
        return;
      }

      this.deletingId.set(weekPrice.ruleId);
      this.api.deleteWeekPrice(gid, weekPrice.ruleId).subscribe({
        next: () => {
          this.deletingId.set(null);
          this.snackBar.open(`Week price deleted.`, 'Close', { duration: 3000 });
          this.loadData();
        },
        error: (error: HttpErrorResponse) => {
          this.deletingId.set(null);
          this.snackBar.open(this.errorMessage(error, 'Unable to delete the week price.'), 'Close', { duration: 5000 });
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

  trackByRuleId(_index: number, wp: WeekPriceResponse): number {
    return wp.ruleId;
  }

  getAreaName(areaId: number): string {
    const area = this.areas().find(a => a.areaId === areaId);
    return area ? area.areaName : 'Unknown';
  }

  getMemberTypeName(memberTypeId: number): string {
    const memberType = this.memberTypes().find(mt => mt.typeId === memberTypeId);
    return memberType ? memberType.typeName : 'Unknown';
  }

  private openWeekPriceDialog(weekPrice?: WeekPriceResponse): void {
    const gid = this.netbarId();
    if (gid === null) {
      this.snackBar.open('Your session has expired. Please log in again.', 'Close', { duration: 5000 });
      return;
    }

    this.dialog.open(WeekPriceFormDialogComponent, {
      data: { 
        gid, 
        weekPrice,
        areas: this.areas(),
        memberTypes: this.memberTypes()
      },
      width: '40rem',
      maxWidth: '95vw',
      autoFocus: 'first-tabbable'
    }).afterClosed().subscribe((savedPrice: WeekPriceResponse | undefined) => {
      if (!savedPrice) {
        return;
      }
      this.snackBar.open(
        weekPrice ? `Week price updated.` : `Week price created.`,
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
