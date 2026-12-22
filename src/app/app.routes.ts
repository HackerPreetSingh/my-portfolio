import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'api', loadComponent: () => import('./pages/api/api-page.component').then(m => m.ApiPageComponent) },
];
