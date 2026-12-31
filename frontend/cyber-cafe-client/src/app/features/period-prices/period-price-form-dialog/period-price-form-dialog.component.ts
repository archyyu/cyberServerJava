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
import { MatSelectModule } from '@angular/material/select';
import { HttpErrorResponse } from '@angular/common/http';
import { ApiService } from '../../../core/services/api.service';
import { PeriodPriceResponse, PeriodPriceRequest } from '../../../core/models/period-price.model';
import { Area } from '../../../core/models/machine.model';
import { MemberType } from '../../../core/models/member-type.model';

interface PeriodPriceDialogData {
  gid: number;
  periodPrice?: PeriodPriceResponse;
  areas: Area[];
  memberTypes: MemberType[];
}

@Component({
  selector: 'app-period-price-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule
  ],
  templateUrl: './period-price-form-dialog.component.html',
  styleUrl: './period-price-form-dialog.component.scss'
})
export class PeriodPriceFormDialogComponent implements OnInit {
  private readonly dialogRef = inject(MatDialogRef<PeriodPriceFormDialogComponent>);
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  
  readonly data: PeriodPriceDialogData = inject(MAT_DIALOG_DATA);

  readonly form: FormGroup;
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly areas = signal<Area[]>([]);
  readonly memberTypes = signal<MemberType[]>([]);

  constructor() {
    this.form = this.fb.group({
      areaId: [null as number | null, [Validators.required, Validators.min(1)]],
      memberType: [null as number | null, [Validators.required, Validators.min(1)]],
      startTime: [0, [Validators.required, Validators.min(0), Validators.max(24)]],
      endTime: [0, [Validators.required, Validators.min(0), Validators.max(24)]],
      price: [0, [Validators.required, Validators.min(0)]],
      periodTime: [30, [Validators.required, Validators.min(1)]],
      byType: [0, [Validators.required, Validators.min(0)]],
      typeFlag: [0, [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit(): void {
    this.areas.set(this.data.areas);
    this.memberTypes.set(this.data.memberTypes);
    
    if (this.data.periodPrice) {
      this.form.patchValue({
        areaId: this.data.periodPrice.areaId,
        memberType: this.data.periodPrice.memberType,
        startTime: this.data.periodPrice.startTime,
        endTime: this.data.periodPrice.endTime,
        price: this.data.periodPrice.price,
        periodTime: this.data.periodPrice.periodTime,
        byType: this.data.periodPrice.byType,
        typeFlag: this.data.periodPrice.typeFlag
      });
    } else {
      // Set defaults if available
      if (this.data.areas.length > 0) {
        this.form.get('areaId')?.setValue(this.data.areas[0].areaId);
      }
      if (this.data.memberTypes.length > 0) {
        this.form.get('memberType')?.setValue(this.data.memberTypes[0].typeId);
      }
    }
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.error.set(null);

    const request: PeriodPriceRequest = {
      areaId: Number(this.form.value.areaId),
      memberType: Number(this.form.value.memberType),
      startTime: Number(this.form.value.startTime),
      endTime: Number(this.form.value.endTime),
      price: Number(this.form.value.price),
      periodTime: Number(this.form.value.periodTime),
      byType: Number(this.form.value.byType),
      typeFlag: Number(this.form.value.typeFlag)
    };

    const gid = this.data.gid;
    const ruleId = this.data.periodPrice?.ruleId;

    const observable = ruleId
      ? this.api.updatePeriodPrice(gid, ruleId, request)
      : this.api.createPeriodPrice(gid, request);

    observable.subscribe({
      next: (response) => {
        this.saving.set(false);
        this.dialogRef.close(response);
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.error.set(err.error?.message || 'Unable to save period price. Please try again.');
      }
    });
  }

  cancel(): void {
    this.dialogRef.close();
  }

  getTitle(): string {
    return this.data.periodPrice ? 'Edit Period Price' : 'Create Period Price';
  }

  getAreaName(areaId: number): string {
    const area = this.areas().find(a => a.areaId === areaId);
    return area ? area.areaName : 'Unknown';
  }

  getMemberTypeName(memberTypeId: number): string {
    const memberType = this.memberTypes().find(mt => mt.typeId === memberTypeId);
    return memberType ? `${memberType.typeName} (${memberType.discount}%)` : 'Unknown';
  }

  formatTime(hour: number): string {
    const hours = Math.floor(hour);
    const minutes = Math.round((hour - hours) * 60);
    const paddedHours = hours.toString().padStart(2, '0');
    const paddedMinutes = minutes.toString().padStart(2, '0');
    return `${paddedHours}:${paddedMinutes}`;
  }
}
