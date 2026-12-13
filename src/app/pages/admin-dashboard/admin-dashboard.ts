
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../core/services/auth';
import { PhotoService } from '../../core/services/photo';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css'
})
export class AdminDashboard implements OnInit {

  title = '';
  description = '';

  selectedFile: File | null = null;
  previewUrl: string | null = null;

  photos: any[] = [];

  uploading = false;
  loadingPhotos = false;

  updatingPhotoId: string | null = null;
  deletingPhotoId: string | null = null;

  message = '';
  errorMessage = '';

  constructor(
    private photoService: PhotoService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    await this.loadPhotos();
  }

  async loadPhotos() {
    this.loadingPhotos = true;
    this.errorMessage = '';

    try {
      this.photos = await this.photoService.getAdminPhotos();
    } catch (error: any) {
      console.error('Admin photo loading error:', error);
      this.errorMessage =
        error.message || 'Unable to load administrator photos.';
    } finally {
      this.loadingPhotos = false;
      this.cdr.detectChanges();
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      this.errorMessage =
        'Please select JPEG, PNG, or WebP.';

      input.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.errorMessage =
        'Image must not exceed 5 MB.';

      input.value = '';
      return;
    }

    this.clearPreview();

    this.selectedFile = file;
    this.previewUrl = URL.createObjectURL(file);

    this.errorMessage = '';
    this.message = '';
  }

  async uploadPhoto() {
    if (!this.selectedFile || !this.title.trim()) {
      this.errorMessage =
        'Please select an image and enter a title.';
      return;
    }

    this.uploading = true;
    this.errorMessage = '';
    this.message = '';

    try {
      await this.photoService.uploadPhoto(
        this.selectedFile,
        this.title.trim(),
        this.description.trim()
      );

      this.message = 'Photo uploaded successfully!';

      this.title = '';
      this.description = '';
      this.selectedFile = null;

      this.clearPreview();

      await this.loadPhotos();

    } catch (error: any) {
      console.error('Photo upload error:', error);
      this.errorMessage =
        error.message || 'Photo upload failed.';
    } finally {
      this.uploading = false;
      this.cdr.detectChanges();
    }
  }

  async togglePublication(photo: any) {
    this.updatingPhotoId = photo.id;
    this.message = '';
    this.errorMessage = '';

    try {
      await this.photoService.updatePhotoPublication(
        photo.id,
        !photo.is_published
      );

      this.message = photo.is_published
        ? 'Photo unpublished successfully.'
        : 'Photo published successfully.';

      await this.loadPhotos();

    } catch (error: any) {
      console.error('Publication update error:', error);
      this.errorMessage =
        error.message || 'Unable to update photo.';
    } finally {
      this.updatingPhotoId = null;
      this.cdr.detectChanges();
    }
  }

  async deletePhoto(photo: any) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${photo.title}"?`
    );

    if (!confirmed) return;

    this.deletingPhotoId = photo.id;
    this.message = '';
    this.errorMessage = '';

    try {
      const result =
        await this.photoService.deletePhoto(photo);

      if (result.storageCleanupFailed) {
        this.errorMessage =
          'Photo record deleted, but the image remains in Storage. Please check Supabase Storage.';
      } else {
        this.message = 'Photo deleted successfully.';
      }

      await this.loadPhotos();

    } catch (error: any) {
      console.error('Photo deletion error:', error);
      this.errorMessage =
        error.message || 'Unable to delete photo.';
    } finally {
      this.deletingPhotoId = null;
      this.cdr.detectChanges();
    }
  }

  clearPreview() {
    if (this.previewUrl) {
      URL.revokeObjectURL(this.previewUrl);
      this.previewUrl = null;
    }
  }

  ngOnDestroy() {
    this.clearPreview();
  }

  async logout() {
    try {
      await this.authService.logout();
      await this.router.navigate(['/admin/login']);
    } catch (error) {
      console.error('Logout error:', error);
      this.errorMessage =
        'Unable to log out. Please try again.';
    }
  }
}
