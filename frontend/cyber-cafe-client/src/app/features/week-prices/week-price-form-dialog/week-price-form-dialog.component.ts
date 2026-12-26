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
import { WeekPriceResponse, WeekPriceRequest } from '../../../core/models/week-price.model';
import { Area } from '../../../core/models/machine.model';

interface WeekPriceDialogData {
  gid: number;
  weekPrice?: WeekPriceResponse;
  areas: Area[];
  memberTypes: any[];
}

@Component({
  selector: 'app-week-price-form-dialog',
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
  templateUrl: './week-price-form-dialog.component.html',
  styleUrl: './week-price-form-dialog.component.scss'
})
export class WeekPriceFormDialogComponent implements OnInit {
  private readonly dialogRef = inject(MatDialogRef<WeekPriceFormDialogComponent>);
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  
  readonly data: WeekPriceDialogData = inject(MAT_DIALOG_DATA);

  readonly form: FormGroup;
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly areas = signal<Area[]>([]);
  readonly memberTypes = signal<any[]>([]);

  constructor() {
    this.form = this.fb.group({
      areaId: [null as number | null, [Validators.required, Validators.min(1)]],
      memberType: [null as number | null, [Validators.required, Validators.min(1)]],
      ignoreTime: [0, [Validators.required, Validators.min(0)]],
      startPrice: [0, [Validators.required, Validators.min(0)]],
      minCostPrice: [0, [Validators.required, Validators.min(0)]],
      price: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.areas.set(this.data.areas);
    this.memberTypes.set(this.data.memberTypes);
    
    if (this.data.weekPrice) {
      this.form.patchValue({
        areaId: this.data.weekPrice.areaId,
        memberType: this.data.weekPrice.memberType,
        ignoreTime: this.data.weekPrice.ignoreTime,
        startPrice: this.data.weekPrice.startPrice,
        minCostPrice: this.data.weekPrice.minCostPrice,
        price: this.data.weekPrice.price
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

    const request: WeekPriceRequest = {
      areaId: Number(this.form.value.areaId),
      memberType: Number(this.form.value.memberType),
      ignoreTime: Number(this.form.value.ignoreTime),
      startPrice: Number(this.form.value.startPrice),
      minCostPrice: Number(this.form.value.minCostPrice),
      price: this.form.value.price
    };

    const gid = this.data.gid;
    const ruleId = this.data.weekPrice?.ruleId;

    const observable = ruleId
      ? this.api.updateWeekPrice(gid, ruleId, request)
      : this.api.createWeekPrice(gid, request);

    observable.subscribe({
      next: (response) => {
        this.saving.set(false);
        this.dialogRef.close(response);
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.error.set(err.error?.message || 'Unable to save week price. Please try again.');
      }
    });
  }

  cancel(): void {
    this.dialogRef.close();
  }

  getTitle(): string {
    return this.data.weekPrice ? 'Edit Week Price' : 'Create Week Price';
  }

  getAreaName(areaId: number): string {
    const area = this.areas().find(a => a.areaId === areaId);
    return area ? area.areaName : 'Unknown';
  }

  getMemberTypeName(memberTypeId: number): string {
    const memberType = this.memberTypes().find(mt => mt.typeId === memberTypeId);
    return memberType ? `${memberType.typeName} (${memberType.discount}%)` : 'Unknown';
  }
}
