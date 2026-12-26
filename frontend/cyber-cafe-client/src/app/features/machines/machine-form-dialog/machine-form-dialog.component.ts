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
import { Machine, Area } from '../../../core/models/machine.model';

interface MachineDialogData {
  gid: number;
  machine?: Machine;
  areas: Area[];
}

@Component({
  selector: 'app-machine-form-dialog',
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
  templateUrl: './machine-form-dialog.component.html',
  styleUrl: './machine-form-dialog.component.scss'
})
export class MachineFormDialogComponent implements OnInit {
  private readonly dialogRef = inject(MatDialogRef<MachineFormDialogComponent>);
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  
  readonly data: MachineDialogData = inject(MAT_DIALOG_DATA);

  readonly form: FormGroup;
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly areas = signal<Area[]>([]);

  constructor() {
    this.form = this.fb.group({
      machineName: ['', [Validators.required, Validators.maxLength(100)]],
      areaId: [null as number | null, [Validators.required]],
      mac: ['', [Validators.maxLength(100)]],
      ip: ['', [Validators.maxLength(100)]],
      ipMask: ['', [Validators.maxLength(100)]]
    });
  }

  ngOnInit(): void {
    this.areas.set(this.data.areas);
    
    if (this.data.machine) {
      this.form.patchValue({
        machineName: this.data.machine.machineName,
        areaId: this.data.machine.areaId,
        mac: this.data.machine.mac || '',
        ip: this.data.machine.ip || '',
        ipMask: this.data.machine.ipMask || ''
      });
    } else {
      // Set default area if available
      if (this.data.areas.length > 0) {
        this.form.get('areaId')?.setValue(this.data.areas[0].areaId);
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

    const request = {
      machineName: this.form.value.machineName.trim(),
      areaId: Number(this.form.value.areaId),
      mac: this.form.value.mac || null,
      ip: this.form.value.ip || null,
      ipMask: this.form.value.ipMask || null
    };

    const gid = this.data.gid;
    const machineID = this.data.machine?.machineID;

    const observable = machineID
      ? this.api.updateMachine(gid, machineID, request)
      : this.api.createMachine(gid, request);

    observable.subscribe({
      next: (response) => {
        this.saving.set(false);
        this.dialogRef.close(response);
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.error.set(err.error?.message || 'Unable to save machine. Please try again.');
      }
    });
  }

  cancel(): void {
    this.dialogRef.close();
  }

  getTitle(): string {
    return this.data.machine ? 'Edit Machine' : 'Create Machine';
  }
}
