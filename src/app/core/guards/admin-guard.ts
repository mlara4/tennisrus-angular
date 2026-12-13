import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth';

export const adminGuard: CanActivateFn =
  async (route, state) => {

    const authService = inject(AuthService);
    const router = inject(Router);

    try {
      const isAdmin = await authService.isAdmin();

      if (isAdmin) {
        return true;
      }

      return router.createUrlTree(
        ['/admin/login'],
        {
          queryParams: {
            returnUrl: state.url
          }
        }
      );

    } catch (error) {
      console.error('Admin guard error:', error);

      return router.createUrlTree(['/admin/login']);
    }
  };
