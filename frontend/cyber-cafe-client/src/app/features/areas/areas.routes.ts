import { Routes } from '@angular/router';
import { AreaListComponent } from './area-list/area-list.component';

export const areasRoutes: Routes = [
  {
    path: '',
    component: AreaListComponent,
    title: 'Area Management | Cyber Cafe'
  }
];
