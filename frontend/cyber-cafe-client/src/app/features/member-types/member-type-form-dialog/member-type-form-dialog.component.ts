import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { HttpErrorResponse } from '@angular/common/http';
import { ApiService } from '../../../core/services/api.service';
import { MemberTypeResponse, MemberTypeRequest } from '../../../core/models/member-type.model';

interface MemberTypeDialogData {
  gid: number;
  memberType?: MemberTypeResponse;
}

@Component({
  selector: 'app-member-type-form-dialog',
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
  templateUrl: './member-type-form-dialog.component.html',
  styleUrl: './member-type-form-dialog.component.scss'
})
export class MemberTypeFormDialogComponent implements OnInit {
  private readonly dialogRef = inject(MatDialogRef<MemberTypeFormDialogComponent>);
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  
  readonly data: MemberTypeDialogData = inject(MAT_DIALOG_DATA);

  readonly form: FormGroup;
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  constructor() {
    this.form = this.fb.group({
      typeName: ['', [Validators.required, Validators.maxLength(100)]],
      discount: [0, [Validators.required, Validators.min(0), Validators.max(100)]]
    });
  }

  ngOnInit(): void {
    if (this.data.memberType) {
      this.form.patchValue({
        typeName: this.data.memberType.typeName,
        discount: this.data.memberType.discount
      });
    }
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.error.set(null);

    const request: MemberTypeRequest = {
      typeName: this.form.value.typeName.trim(),
      discount: Number(this.form.value.discount)
    };

    const gid = this.data.gid;
    const typeId = this.data.memberType?.typeId;

    const observable = typeId
      ? this.api.updateMemberType(gid, typeId, request)
      : this.api.createMemberType(gid, request);

    observable.subscribe({
      next: (response) => {
        this.saving.set(false);
        this.dialogRef.close(response);
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.error.set(err.error?.message || 'Unable to save member type. Please try again.');
      }
    });
  }

  cancel(): void {
    this.dialogRef.close();
  }

  getTitle(): string {
    return this.data.memberType ? 'Edit Member Type' : 'Create Member Type';
  }
}
