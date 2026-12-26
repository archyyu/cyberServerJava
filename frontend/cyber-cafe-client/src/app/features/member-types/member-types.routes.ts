import { Routes } from '@angular/router';
import { MemberTypeListComponent } from './member-type-list/member-type-list.component';

export const memberTypesRoutes: Routes = [
  {
    path: '',
    component: MemberTypeListComponent,
    title: 'Member Type Management | Cyber Cafe'
  }
];
