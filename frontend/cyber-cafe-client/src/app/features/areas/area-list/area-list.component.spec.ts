import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { Area, AreaRow, Machine } from '../../../core/models/machine.model';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { AreaListComponent } from './area-list.component';

describe('AreaListComponent', () => {
  let api: jasmine.SpyObj<ApiService>;
  let auth: jasmine.SpyObj<AuthService>;
  let dialog: jasmine.SpyObj<MatDialog>;
  let snackBar: jasmine.SpyObj<MatSnackBar>;

  const areas: Area[] = [
    { areaId: 1, areaName: 'Main Hall', roomType: 1, gid: 1 },
    { areaId: 2, areaName: 'Quiet Room', roomType: 2, gid: 1 }
  ];
  const machines: Machine[] = [
    { machineID: 1, machineName: 'PC-01', areaId: 1, state: 1, mac: '', ip: '', ipMask: '', gid: 1 },
    { machineID: 2, machineName: 'PC-02', areaId: 1, state: 1, mac: '', ip: '', ipMask: '', gid: 1 }
  ];

  beforeEach(() => {
    api = jasmine.createSpyObj<ApiService>('ApiService', [
      'getAreas', 'getMachines', 'deleteArea'
    ]);
    auth = jasmine.createSpyObj<AuthService>('AuthService', ['getUser']);
    dialog = jasmine.createSpyObj<MatDialog>('MatDialog', ['open']);
    snackBar = jasmine.createSpyObj<MatSnackBar>('MatSnackBar', ['open']);

    auth.getUser.and.returnValue({ gid: 1 });
    api.getAreas.and.returnValue(of(areas));
    api.getMachines.and.returnValue(of(machines));

    TestBed.configureTestingModule({
      imports: [AreaListComponent, NoopAnimationsModule],
      providers: [
        { provide: ApiService, useValue: api },
        { provide: AuthService, useValue: auth },
        { provide: MatDialog, useValue: dialog },
        { provide: MatSnackBar, useValue: snackBar }
      ]
    });
  });

  function createComponent(): AreaListComponent {
    const fixture = TestBed.createComponent(AreaListComponent);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  it('loads areas and calculates active machine counts', () => {
    const component = createComponent();

    expect(component.loading()).toBeFalse();
    expect(component.areas()).toEqual(areas);
    expect(component.areaRows()[0].machineCount).toBe(2);
    expect(component.areaRows()[1].machineCount).toBe(0);
    expect(component.totalActiveMachines()).toBe(2);
  });

  it('filters areas by name, ID, and room type', () => {
    const component = createComponent();

    component.searchControl.setValue('quiet');
    expect(component.filteredAreas().map((area) => area.areaId)).toEqual([2]);

    component.searchControl.setValue('1');
    expect(component.filteredAreas().map((area) => area.areaId)).toEqual([1]);

    component.searchControl.setValue('2');
    expect(component.filteredAreas().map((area) => area.areaId)).toEqual([2]);
  });

  it('shows an error state when loading fails', () => {
    api.getAreas.and.returnValue(throwError(() => new HttpErrorResponse({
      status: 500,
      error: { message: 'Database unavailable' }
    })));

    const component = createComponent();

    expect(component.loading()).toBeFalse();
    expect(component.loadError()).toBe('Database unavailable');
    expect(component.areas()).toEqual([]);
  });

  it('deletes an area only after confirmation', () => {
    dialog.open.and.returnValue({ afterClosed: () => of(true) } as any);
    api.deleteArea.and.returnValue(of(void 0));
    const component = createComponent();
    const row: AreaRow = { ...areas[0], machineCount: 2 };

    component.deleteArea(row);

    expect(api.deleteArea).toHaveBeenCalledWith(1, 1);
    expect(snackBar.open).toHaveBeenCalled();
  });

  it('does not delete when confirmation is dismissed', () => {
    dialog.open.and.returnValue({ afterClosed: () => of(false) } as any);
    const component = createComponent();

    component.deleteArea({ ...areas[0], machineCount: 2 });

    expect(api.deleteArea).not.toHaveBeenCalled();
  });
});
