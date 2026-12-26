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
import { MatTableModule } from '@angular/material/table';
import { AuthService } from '../../../core/services/auth.service';
import { ApiService } from '../../../core/services/api.service';
import { MemberTypeResponse } from '../../../core/models/member-type.model';
import { ConfirmationDialogComponent } from '../../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { MemberTypeFormDialogComponent } from '../member-type-form-dialog/member-type-form-dialog.component';

@Component({
  selector: 'app-member-type-list',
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
    MatTableModule
  ],
  templateUrl: './member-type-list.component.html',
  styleUrl: './member-type-list.component.scss'
})
export class MemberTypeListComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly authService = inject(AuthService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly memberTypes = signal<MemberTypeResponse[]>([]);
  readonly loading = signal(true);
  readonly loadError = signal<string | null>(null);
  readonly deletingId = signal<number | null>(null);
  readonly searchControl = new FormControl('', { nonNullable: true });

  private readonly searchTerm = toSignal(this.searchControl.valueChanges, { initialValue: '' });

  readonly displayedColumns: string[] = ['typeId', 'typeName', 'discount', 'actions'];

  readonly filteredMemberTypes = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    if (!query) {
      return this.memberTypes();
    }
    return this.memberTypes().filter((type) =>
      type.typeName.toLowerCase().includes(query) ||
      String(type.typeId).includes(query) ||
      String(type.discount).includes(query)
    );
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
    
    this.api.getMemberTypes(gid).subscribe({
      next: (types) => {
        this.memberTypes.set(types);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.memberTypes.set([]);
        this.loading.set(false);
        this.loadError.set(this.errorMessage(error, 'Unable to load member types. Please try again.'));
      }
    });
  }

  openCreateDialog(): void {
    this.openMemberTypeDialog();
  }

  openEditDialog(memberType: MemberTypeResponse): void {
    this.openMemberTypeDialog(memberType);
  }

  deleteMemberType(memberType: MemberTypeResponse): void {
    const gid = this.netbarId();
    if (gid === null) {
      this.snackBar.open('Your session has expired. Please log in again.', 'Close', { duration: 5000 });
      return;
    }

    this.dialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Delete member type?',
        message: `Delete "${memberType.typeName}" (Discount: ${memberType.discount}%)? This cannot be undone.`,
        confirmText: 'Delete type',
        cancelText: 'Keep type'
      },
      width: '26rem',
      maxWidth: '95vw'
    }).afterClosed().subscribe((confirmed: boolean | undefined) => {
      if (!confirmed) {
        return;
      }

      this.deletingId.set(memberType.typeId);
      this.api.deleteMemberType(gid, memberType.typeId).subscribe({
        next: () => {
          this.deletingId.set(null);
          this.snackBar.open(`Member type "${memberType.typeName}" deleted.`, 'Close', { duration: 3000 });
          this.loadData();
        },
        error: (error: HttpErrorResponse) => {
          this.deletingId.set(null);
          this.snackBar.open(this.errorMessage(error, 'Unable to delete the member type.'), 'Close', { duration: 5000 });
        }
      });
    });
  }

  clearSearch(): void {
    this.searchControl.setValue('');
  }

  trackByTypeId(_index: number, type: MemberTypeResponse): number {
    return type.typeId;
  }

  private openMemberTypeDialog(memberType?: MemberTypeResponse): void {
    const gid = this.netbarId();
    if (gid === null) {
      this.snackBar.open('Your session has expired. Please log in again.', 'Close', { duration: 5000 });
      return;
    }

    this.dialog.open(MemberTypeFormDialogComponent, {
      data: { gid, memberType },
      width: '30rem',
      maxWidth: '95vw',
      autoFocus: 'first-tabbable'
    }).afterClosed().subscribe((savedType: MemberTypeResponse | undefined) => {
      if (!savedType) {
        return;
      }
      this.snackBar.open(
        memberType ? `Member type "${savedType.typeName}" updated.` : `Member type "${savedType.typeName}" created.`,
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
