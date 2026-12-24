import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { Area } from '../../../core/models/machine.model';
import { ApiService } from '../../../core/services/api.service';
import { AreaFormDialogComponent, AreaFormDialogData } from './area-form-dialog.component';

describe('AreaFormDialogComponent', () => {
  let api: jasmine.SpyObj<ApiService>;
  let dialogRef: jasmine.SpyObj<MatDialogRef<AreaFormDialogComponent>>;
  let data: AreaFormDialogData;

  const savedArea: Area = {
    areaId: 10,
    areaName: 'Main Hall',
    roomType: 2,
    gid: 1
  };

  beforeEach(() => {
    api = jasmine.createSpyObj<ApiService>('ApiService', ['createArea', 'updateArea']);
    dialogRef = jasmine.createSpyObj<MatDialogRef<AreaFormDialogComponent>>('MatDialogRef', ['close']);
    data = { gid: 1 };

    TestBed.configureTestingModule({
      imports: [AreaFormDialogComponent, NoopAnimationsModule],
      providers: [
        { provide: ApiService, useValue: api },
        { provide: MatDialogRef, useValue: dialogRef },
        { provide: MAT_DIALOG_DATA, useFactory: () => data }
      ]
    });
  });

  function createComponent(): AreaFormDialogComponent {
    const fixture = TestBed.createComponent(AreaFormDialogComponent);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  it('marks invalid fields as touched and does not call the API', () => {
    const component = createComponent();
    component.form.controls.areaName.setValue('   ');

    component.submit();

    expect(component.form.controls.areaName.touched).toBeTrue();
    expect(api.createArea).not.toHaveBeenCalled();
    expect(api.updateArea).not.toHaveBeenCalled();
  });

  it('creates an area with a trimmed name', () => {
    api.createArea.and.returnValue(of(savedArea));
    const component = createComponent();
    component.form.setValue({ areaName: '  Main Hall  ', roomType: 2 });

    component.submit();

    expect(api.createArea).toHaveBeenCalledWith(1, { areaName: 'Main Hall', roomType: 2 });
    expect(dialogRef.close).toHaveBeenCalledWith(savedArea);
  });

  it('updates an existing area', () => {
    data = { gid: 1, area: savedArea };
    api.updateArea.and.returnValue(of(savedArea));
    const component = createComponent();
    component.form.controls.areaName.setValue('Updated Hall');

    component.submit();

    expect(api.updateArea).toHaveBeenCalledWith(1, 10, { areaName: 'Updated Hall', roomType: 2 });
    expect(api.createArea).not.toHaveBeenCalled();
  });

  it('keeps the dialog open and shows a server error', () => {
    api.createArea.and.returnValue(throwError(() => new HttpErrorResponse({
      status: 400,
      error: { message: 'Area name already exists' }
    })));
    const component = createComponent();
    component.form.setValue({ areaName: 'Main Hall', roomType: 2 });

    component.submit();

    expect(component.saving()).toBeFalse();
    expect(component.serverError()).toBe('Area name already exists');
    expect(component.dialogRef.disableClose).toBeFalse();
    expect(dialogRef.close).not.toHaveBeenCalled();
  });
});
