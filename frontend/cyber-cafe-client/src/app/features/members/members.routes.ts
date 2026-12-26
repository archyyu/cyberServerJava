import { Routes } from '@angular/router';
import { MemberListComponent } from './member-list/member-list.component';
import { MemberFormComponent } from './member-form/member-form.component';

export const membersRoutes: Routes = [
  {
    path: '',
    component: MemberListComponent,
    title: 'Members | Cyber Cafe'
  },
  {
    path: 'add',
    component: MemberFormComponent,
    title: 'Add Member | Cyber Cafe'
  },
  {
    path: 'edit/:memberId',
    component: MemberFormComponent,
    title: 'Edit Member | Cyber Cafe'
  }
];
