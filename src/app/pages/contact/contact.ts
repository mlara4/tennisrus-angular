
import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class Contact {
  name = '';
  email = '';
  subject = '';
  message = '';

  isSubmitting = false;
  successMessage = '';
  errorMessage = '';

  constructor(private cdr: ChangeDetectorRef) {}

  async submitForm(): Promise<void> {
    this.successMessage = '';
    this.errorMessage = '';

    if (
      !this.name.trim() ||
      !this.email.trim() ||
      !this.subject.trim() ||
      !this.message.trim()
    ) {
      this.errorMessage = 'Please complete all fields.';
      return;
    }

    this.isSubmitting = true;
    this.cdr.detectChanges();

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: this.name,
          email: this.email,
          subject: this.subject,
          message: this.message,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Unable to send your message.'
        );
      }

      this.successMessage =
        'Your message has been sent successfully!';

      this.name = '';
      this.email = '';
      this.subject = '';
      this.message = '';

    } catch (error) {
      this.errorMessage =
        error instanceof Error
          ? error.message
          : 'Unable to send your message. Please try again.';

    } finally {
      this.isSubmitting = false;
      this.cdr.detectChanges();
    }
  }
}
