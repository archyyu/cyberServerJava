import { Routes } from '@angular/router';
import { PeriodPriceListComponent } from './period-price-list/period-price-list.component';

export const periodPricesRoutes: Routes = [
  {
    path: '',
    component: PeriodPriceListComponent,
    title: 'Period Price Management | Cyber Cafe'
  }
];
