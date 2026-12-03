import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AnnouncementService } from '../../../services/announcement.service';
import { NotificationService } from '../../../services/notification.service';
import { ANNOUNCEMENT_CATEGORIES } from '../../../models/announcement.model';
import { Component, OnInit, Optional } from '@angular/core';
import {MatDialogModule, MatDialogRef} from '@angular/material/dialog';

@Component({
  selector: 'app-announcement-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule
  ],
  templateUrl: './announcement-form.component.html',
  styleUrl: './announcement-form.component.scss'
})
export class AnnouncementFormComponent implements OnInit {
  form: FormGroup;
  categories = ANNOUNCEMENT_CATEGORIES;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private service: AnnouncementService,
    private router: Router,
    private notification: NotificationService,
    @Optional() public dialogRef: MatDialogRef<AnnouncementFormComponent>
    // Если открываешь как модалку, раскомментируй:
    // public dialogRef: MatDialogRef<AnnouncementFormComponent>
  ) {
    this.form = this.fb.group({
      category: ['', Validators.required],
      title: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],
      description: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  ngOnInit(): void {}

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.service.create(this.form.value).subscribe({
      next: () => {
        this.notification.showSuccess('Заявка успешно создана');
        this.isLoading = false;

        if (this.dialogRef) {
          this.dialogRef.close(true);
        } else {
          this.router.navigate(['/app/announcements']);
        }
      },
      error: (err) => {
        this.isLoading = false; // <-- ОБЯЗАТЕЛЬНО выключаем лоадер
        const msg = err.error?.message || 'Ошибка при создании заявки';
        this.notification.showError(msg);
      }
    });
  }
  onCancel(): void {
    if (this.dialogRef) {
      this.dialogRef.close(false);
    } else {
      this.router.navigate(['/app/announcements']);
    }
  }
}
