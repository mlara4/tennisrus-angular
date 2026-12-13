
import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase';
import { SupabaseClient } from '@supabase/supabase-js';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private supabase: SupabaseClient;

  constructor(
    private supabaseService: SupabaseService
  ) {
    this.supabase = this.supabaseService.getClient();
  }

  // Administrator login
  async login(email: string, password: string) {

    const { data, error } =
      await this.supabase.auth.signInWithPassword({
        email,
        password
      });

    if (error) {
      throw error;
    }

    // Verify administrator role
    if (data.user.app_metadata?.['role'] !== 'admin') {
      await this.supabase.auth.signOut();

      throw new Error('Administrator access denied.');
    }

    return data.user;
  }

  // Verify current authenticated user
  async isAdmin(): Promise<boolean> {

    const { data, error } =
      await this.supabase.auth.getUser();

    if (error || !data.user) {
      return false;
    }

    return data.user.app_metadata?.['role'] === 'admin';
  }

  // Get current administrator
  async getCurrentUser() {

    const { data, error } =
      await this.supabase.auth.getUser();

    if (error) {
      throw error;
    }

    return data.user;
  }

  // Administrator logout
  async logout() {

    const { error } =
      await this.supabase.auth.signOut();

    if (error) {
      throw error;
    }
  }
}
