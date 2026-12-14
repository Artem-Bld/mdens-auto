import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Catalog } from './pages/catalog/catalog';
import { CarDetails } from './pages/car-details/car-details';
import { Account } from './pages/account/account';
import { Admin } from './pages/admin/admin';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    component: Home
  },
  {
    path: 'catalog',
    component: Catalog
  },
  {
    path: 'car/:id',
    component: CarDetails
  },
  {
    path: 'account',
    component: Account
  },
  {
    path: 'admin',
    component: Admin,
    canActivate: [adminGuard]
  },
  {
    path: '**' ,
    redirectTo: ''
  }
];
