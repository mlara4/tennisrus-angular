
import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SupabaseService {

  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient(
      environment.supabaseUrl,
      environment.supabaseKey
    );
  }

  // Expose the Supabase client to other services
  getClient(): SupabaseClient {
    return this.supabase;
  }

  // Test database connection
  async testConnection() {
    const { data, error } = await this.supabase
      .from('photos')
      .select('id')
      .limit(1);

    if (error) {
      throw error;
    }

    return data;
  }

  // Retrieve published photos
  async getPublishedPhotos() {
    const { data, error } = await this.supabase
      .from('photos')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return data;
  }
}
