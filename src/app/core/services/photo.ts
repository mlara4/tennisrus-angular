
import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase';

@Injectable({
  providedIn: 'root'
})
export class PhotoService {

  private supabase;

  private bucket = 'tennisrus-photos';

  constructor(
    private supabaseService: SupabaseService
  ) {
    this.supabase = this.supabaseService.getClient();
  }

  async uploadPhoto(
    file: File,
    title: string,
    description: string
  ) {

    // Validate image
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      throw new Error('Only JPEG, PNG, and WebP images are allowed.');
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Image size must not exceed 5 MB.');
    }

    const { data: userData, error: userError } =
      await this.supabase.auth.getUser();

    if (userError || !userData.user) {
      throw new Error('You must be logged in.');
    }

    if (userData.user.app_metadata?.['role'] !== 'admin') {
      throw new Error('Administrator access required.');
    }

    // Generate unique filename
    const extension = file.type.split('/')[1];

    const storagePath =
      `${crypto.randomUUID()}.${extension}`;

    // Upload image to Supabase Storage
    const { error: uploadError } =
      await this.supabase.storage
        .from(this.bucket)
        .upload(storagePath, file, {
          contentType: file.type,
          upsert: false
        });

    if (uploadError) {
      throw uploadError;
    }

    // Get public image URL
    const { data: publicData } =
      this.supabase.storage
        .from(this.bucket)
        .getPublicUrl(storagePath);

    // Save image information in PostgreSQL
    const { data, error: insertError } =
      await this.supabase
        .from('photos')
        .insert({
          title,
          description,
          image_url: publicData.publicUrl,
          storage_path: storagePath,
          uploaded_by: userData.user.id,
          is_published: true
        })
        .select()
        .single();

    // Remove uploaded image if database insertion fails
    if (insertError) {
      await this.supabase.storage
        .from(this.bucket)
        .remove([storagePath]);

      throw insertError;
    }

    return data;
  }

  async getPublishedPhotos() {
    const { data, error } = await this.supabase
      .from('photos')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false });

    if (error) {
        console.error('Supabase database error:', error);
        throw error;
    }

    return data ?? [];
  }


  async getAdminPhotos() {
    const { data, error } = await this.supabase
      .from('photos')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data ?? [];
  }

  async updatePhotoPublication(
    photoId: string,
    published: boolean
  ) {
    const { data, error } = await this.supabase
      .from('photos')
      .update({ is_published: published })
      .eq('id', photoId)
      .select()
      .single();

    if (error) throw error;

    return data;
  }
  
  async deletePhoto(photo: any) {
    console.log('Deleting Storage file:', photo.storage_path);

    const { data: storageData, error: storageError } =
      await this.supabase.storage
        .from(this.bucket)
        .remove([photo.storage_path]);

    console.log('Storage deletion response:', {
      storageData,
      storageError
    });

    if (storageError) {
      throw storageError;
    }

    const { error: databaseError } = await this.supabase
      .from('photos')
      .delete()
      .eq('id', photo.id);

    console.log('Database deletion error:', databaseError);

    if (databaseError) {
      throw databaseError;
    }

    return { storageCleanupFailed: false };
  }

}
