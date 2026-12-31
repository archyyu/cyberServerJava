import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { LayoutComponent } from './layout/layout.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadChildren: () => import('./features/auth/auth.routes').then(m => m.authRoutes),
  },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: 'dashboard',
        loadChildren: () => import('./features/dashboard/dashboard.routes').then(m => m.dashboardRoutes),
      },
      {
        path: 'members',
        loadChildren: () => import('./features/members/members.routes').then(m => m.membersRoutes),
      },
      {
        path: 'member-types',
        loadChildren: () => import('./features/member-types/member-types.routes').then(m => m.memberTypesRoutes),
      },
      {
        path: 'week-prices',
        loadChildren: () => import('./features/week-prices/week-prices.routes').then(m => m.weekPricesRoutes),
      },
      {
        path: 'period-prices',
        loadChildren: () => import('./features/period-prices/period-prices.routes').then(m => m.periodPricesRoutes),
      },
      {
        path: 'machines',
        loadChildren: () => import('./features/machines/machines.routes').then(m => m.machinesRoutes),
      },
      {
        path: 'areas',
        loadChildren: () => import('./features/areas/areas.routes').then(m => m.areasRoutes),
      },
      {
        path: 'online',
        loadChildren: () => import('./features/online/online.routes').then(m => m.onlineRoutes),
      },
      {
        path: 'billing',
        loadChildren: () => import('./features/billing/billing.routes').then(m => m.billingRoutes),
      },
      {
        path: 'settings',
        loadChildren: () => import('./features/settings/settings.routes').then(m => m.settingsRoutes),
      },
      {
        path: '**',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
