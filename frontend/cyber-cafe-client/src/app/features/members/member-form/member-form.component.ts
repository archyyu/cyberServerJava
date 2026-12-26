import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { MemberTypeResponse } from '../../../core/models/member-type.model';

@Component({
  selector: 'app-member-form',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule
  ],
  templateUrl: './member-form.component.html',
  styleUrl: './member-form.component.scss'
})
export class MemberFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  readonly form: FormGroup;
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly memberTypes = signal<MemberTypeResponse[]>([]);
  readonly error = signal<string | null>(null);
  readonly isEditMode = signal(false);

  constructor() {
    this.form = this.fb.group({
      account: ['', [Validators.required, Validators.maxLength(50)]],
      memberName: ['', [Validators.required, Validators.maxLength(100)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      phone: ['', [Validators.maxLength(20)]],
      qq: ['', [Validators.maxLength(20)]],
      sex: [1, [Validators.required, Validators.min(0), Validators.max(2)]],
      birthDay: [''],
      memberType: [1, [Validators.required]],
      baseBalance: [0, [Validators.required, Validators.min(0)]],
      awardBalance: [0, [Validators.required, Validators.min(0)]],
      cashBalance: [0, [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit(): void {
    const gid = this.authService.getUser()?.gid || 1;
    
    // Load member types
    this.api.getMemberTypes(gid).subscribe({
      next: (types) => {
        this.memberTypes.set(types);
        if (types.length > 0 && !this.form.get('memberType')?.value) {
          this.form.get('memberType')?.setValue(types[0].typeId);
        }
      },
      error: () => {
        this.memberTypes.set([]);
      }
    });

    // Check if we're in edit mode
    const memberId = this.route.snapshot.paramMap.get('memberId');
    if (memberId) {
      this.isEditMode.set(true);
      this.loadMember(Number(memberId));
    } else {
      this.loading.set(false);
    }
  }

  loadMember(memberId: number): void {
    this.api.getMemberById(memberId).subscribe({
      next: (member: any) => {
        this.form.patchValue({
          account: member.account,
          memberName: member.memberName,
          phone: member.phone || '',
          qq: member.qq || '',
          sex: member.sex || 1,
          birthDay: member.birthDay || '',
          memberType: member.memberType || 1,
          baseBalance: member.baseBalance || 0,
          awardBalance: member.awardBalance || 0,
          cashBalance: member.cashBalance || 0
        });
        // Don't require password for edit
        this.form.get('password')?.clearValidators();
        this.form.get('password')?.updateValueAndValidity();
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.error.set(err.error?.message || 'Unable to load member data.');
      }
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.error.set(null);

    const memberData = {
      ...this.form.value,
      gid: this.authService.getUser()?.gid || 1
    };

    const memberId = this.route.snapshot.paramMap.get('memberId');
    const observable = memberId
      ? this.api.updateMember(Number(memberId), memberData)
      : this.api.addMember(memberData);

    observable.subscribe({
      next: () => {
        this.saving.set(false);
        const action = memberId ? 'updated' : 'created';
        this.snackBar.open(
          `Member ${action} successfully.`,
          'Close',
          { duration: 3000 }
        );
        this.router.navigate(['/members']);
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.error.set(err.error?.message || 'Unable to save member. Please try again.');
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/members']);
  }

  getTitle(): string {
    return this.isEditMode() ? 'Edit Member' : 'Add Member';
  }
}
