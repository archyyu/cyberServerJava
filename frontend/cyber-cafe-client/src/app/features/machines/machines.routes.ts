import { Routes } from '@angular/router';
import { MachineListComponent } from './machine-list/machine-list.component';

export const machinesRoutes: Routes = [
  {
    path: '',
    component: MachineListComponent
  }
];
