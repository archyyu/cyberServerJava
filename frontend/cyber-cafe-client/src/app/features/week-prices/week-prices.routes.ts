import { Routes } from '@angular/router';
import { WeekPriceListComponent } from './week-price-list/week-price-list.component';

export const weekPricesRoutes: Routes = [
  {
    path: '',
    component: WeekPriceListComponent,
    title: 'Week Price Management | Cyber Cafe'
  }
];
