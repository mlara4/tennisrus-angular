
import { Routes } from '@angular/router';

import { Gallery } from './pages/gallery/gallery';
import { Contact } from './pages/contact/contact';
import { AdminLogin } from './pages/admin-login/admin-login';
import { AdminDashboard } from './pages/admin-dashboard/admin-dashboard';
import { adminGuard } from './core/guards/admin-guard';

export const routes: Routes = [
  {
    path: '',
    component: Gallery
  },
  {
    path: 'contact',
    component: Contact
  },
  {
    path: 'admin/login',
    component: AdminLogin
  },
  {
    path: 'admin/dashboard',
    component: AdminDashboard,
    canActivate: [adminGuard]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
