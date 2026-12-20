import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./page/landing/landing').then((m) => m.Landing) },

  {
    path: 'console',
    loadComponent: () => import('./layout/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      {
        path: '',
        loadComponent: () => import('./page/dashboard/dashboard').then((m) => m.Dashboard),
      },
    ],
  },

  {
    path: 'demo-ui',
    loadComponent: () => import('./page/demo-ui/demo-ui').then((m) => m.DemoUi),
  },

  { path: '**', loadComponent: () => import('./page/landing/landing').then((m) => m.Landing) },
];
