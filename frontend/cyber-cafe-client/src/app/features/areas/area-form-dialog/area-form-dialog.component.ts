import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, ElementRef, inject, signal, ViewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Area, AreaRequest } from '../../../core/models/machine.model';
import { ApiService } from '../../../core/services/api.service';

export interface AreaFormDialogData {
  gid: number;
  area?: Area;
}

@Component({
  selector: 'app-area-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './area-form-dialog.component.html',
  styleUrl: './area-form-dialog.component.scss'
})
export class AreaFormDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  readonly dialogRef = inject(MatDialogRef<AreaFormDialogComponent>);
  readonly data = inject<AreaFormDialogData>(MAT_DIALOG_DATA);

  readonly saving = signal(false);
  readonly serverError = signal<string | null>(null);

  private readonly notWhitespace: ValidatorFn = (control) => {
    return typeof control.value === 'string' && control.value.trim().length > 0
      ? null
      : { whitespace: true };
  };

  readonly form = this.fb.nonNullable.group({
    areaName: [
      this.data.area?.areaName ?? '',
      [Validators.required, Validators.maxLength(100), this.notWhitespace]
    ],
    roomType: [
      this.data.area?.roomType ?? 0,
      [Validators.required, Validators.min(0), Validators.pattern(/^[0-9]+$/)]
    ]
  });

  @ViewChild('areaNameInput') private areaNameInput?: ElementRef<HTMLInputElement>;
  @ViewChild('roomTypeInput') private roomTypeInput?: ElementRef<HTMLInputElement>;

  submit(): void {
    this.serverError.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      const firstInvalidInput = this.form.controls.areaName.invalid
        ? this.areaNameInput
        : this.roomTypeInput;
      firstInvalidInput?.nativeElement.focus();
      return;
    }

    this.saving.set(true);
    this.dialogRef.disableClose = true;

    const request: AreaRequest = {
      areaName: this.form.controls.areaName.value.trim(),
      roomType: this.form.controls.roomType.value
    };
    const saveRequest = this.data.area
      ? this.api.updateArea(this.data.gid, this.data.area.areaId, request)
      : this.api.createArea(this.data.gid, request);

    saveRequest.subscribe({
      next: (area) => this.dialogRef.close(area),
      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        this.dialogRef.disableClose = false;
        this.serverError.set(this.errorMessage(error));
      }
    });
  }

  cancel(): void {
    if (!this.saving()) {
      this.dialogRef.close();
    }
  }

  private errorMessage(error: HttpErrorResponse): string {
    return typeof error.error?.message === 'string'
      ? error.error.message
      : 'Unable to save the area. Please try again.';
  }
}
