
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './admin-login.html',
  styleUrl: './admin-login.css'
})
export class AdminLogin {

  email = '';
  password = '';
  loading = false;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  async onLogin() {

    this.loading = true;
    this.errorMessage = '';

    try {

      await this.authService.login(
        this.email,
        this.password
      );

      await this.router.navigate(['/admin/dashboard']);

    } catch (error: any) {

      console.error('Login error:', error);

      this.errorMessage =
        error.message || 'Unable to log in.';

    } finally {
      this.loading = false;
    }
  }
}
