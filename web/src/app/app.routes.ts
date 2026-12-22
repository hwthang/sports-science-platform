import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './guard/auth.guard';

export const routes: Routes = [
  {
    path: '',
    title: 'Sports Science Platform',
    loadComponent: () => import('./page/landing/landing').then((m) => m.Landing),
  },

  {
    path: 'auth',
    canActivate: [guestGuard],
    loadComponent: () => import('./page/auth/auth').then((m) => m.Auth),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'login' },
      {
        path: 'login',
        title: 'Đăng nhập',
        loadComponent: () => import('./page/auth/login-form/login-form').then((m) => m.LoginForm),
      },
      {
        path: 'register',
        title: 'Đăng ký',
        loadComponent: () =>
          import('./page/auth/register-form/register-form').then((m) => m.RegisterForm),
      },
    ],
  },

  {
    path: 'console',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      {
        path: '',
        title: 'Dashboard',
        loadComponent: () => import('./page/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'users',
        title: 'Người dùng',
        loadComponent: () => import('./page/user/user').then((m) => m.User),
      },
      {
        path: 'metrics',
        title: 'Chỉ số',
        loadComponent: () => import('./page/metric/metric').then((m) => m.Metric),
      },
      {
        path: 'settings',
        title: 'Cài đặt',
        loadComponent: () => import('./page/settings/settings').then((m) => m.Settings),
      },
    ],
  },

  {
    path: 'demo-ui',
    loadComponent: () => import('./page/demo-ui/demo-ui').then((m) => m.DemoUi),
  },

  {
    path: '**',
    title: 'Không tìm thấy trang',
    loadComponent: () => import('./page/not-found/not-found').then((m) => m.NotFound),
  },
];
