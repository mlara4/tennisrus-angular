
import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
  HostListener
} from '@angular/core';

import { PhotoService } from '../../core/services/photo';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-gallery',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './gallery.html',
  styleUrl: './gallery.css'
})
export class Gallery implements OnInit, OnDestroy {

  photos: any[] = [];
  loading = true;
  errorMessage = '';

  // Lightbox properties
  selectedPhotoIndex: number | null = null;

  constructor(
    private photoService: PhotoService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    await this.loadPhotos();
  }

  async loadPhotos() {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    try {
      console.log('Gallery: Calling Supabase...');

      this.photos = await this.photoService.getPublishedPhotos();

      console.log('Photos retrieved:', this.photos.length);

    } catch (error: any) {
      console.error('Gallery loading error:', error);
      this.errorMessage =
        error.message || 'Unable to load photos.';

    } finally {
      this.loading = false;
      this.cdr.detectChanges();

      console.log('Gallery: Loading finished.');
    }
  }

  // Open selected image
  openLightbox(index: number) {
    this.selectedPhotoIndex = index;
    document.body.style.overflow = 'hidden';
  }

  // Close lightbox
  closeLightbox() {
    this.selectedPhotoIndex = null;
    document.body.style.overflow = '';
  }

  // Display previous image
  previousPhoto() {
    if (this.selectedPhotoIndex === null || !this.photos.length) {
      return;
    }

    this.selectedPhotoIndex =
      (this.selectedPhotoIndex - 1 + this.photos.length)
      % this.photos.length;
  }

  // Display next image
  nextPhoto() {
    if (this.selectedPhotoIndex === null || !this.photos.length) {
      return;
    }

    this.selectedPhotoIndex =
      (this.selectedPhotoIndex + 1) % this.photos.length;
  }

  // Keyboard navigation
  @HostListener('document:keydown', ['$event'])
  handleKeyboard(event: KeyboardEvent) {
    if (this.selectedPhotoIndex === null) {
      return;
    }

    if (event.key === 'Escape') {
      this.closeLightbox();
    } else if (event.key === 'ArrowRight') {
      this.nextPhoto();
    } else if (event.key === 'ArrowLeft') {
      this.previousPhoto();
    }
  }

  // Restore page scrolling when component is destroyed
  ngOnDestroy() {
    document.body.style.overflow = '';
  }
}
