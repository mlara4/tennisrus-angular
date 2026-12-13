
import { Component, OnInit, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SupabaseService } from './core/services/supabase';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  standalone: true,
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {

  protected readonly title = signal('tennisrus-angular');

  connectionStatus = 'Connecting to Supabase...';

  constructor(
    private supabaseService: SupabaseService
  ) {}

  async ngOnInit() {
    try {
      const photos = await this.supabaseService.testConnection();

      this.connectionStatus =
        `Connected successfully! Photos found: ${photos.length}`;

      console.log('Supabase connection successful:', photos);

    } catch (error) {
      console.error('Supabase connection error:', error);

      this.connectionStatus = 'Supabase connection failed.';
    }
  }
}
