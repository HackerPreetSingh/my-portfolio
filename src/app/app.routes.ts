import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home.component';

const caseStudy = () => import('./pages/case-study/case-study.component').then(m => m.CaseStudyComponent);

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'api', loadComponent: () => import('./pages/api/api-page.component').then(m => m.ApiPageComponent) },
  { path: 'work/:id', loadComponent: caseStudy, data: { kind: 'work' } },
  { path: 'projects/:id', loadComponent: caseStudy, data: { kind: 'project' } },
];
