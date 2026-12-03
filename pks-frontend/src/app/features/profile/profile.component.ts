import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { UserService } from '../../services/user.service';
import { NotificationService } from '../../services/notification.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule, MatCardModule],
  template: `
    <div class="profile-container">
      <h2>Личный кабинет</h2>

      <mat-card class="profile-card">
        <mat-card-header>
          <mat-card-title>Смена пароля</mat-card-title>
        </mat-card-header>

        <mat-card-content>
          <form [formGroup]="passwordForm" (ngSubmit)="onChangePassword()">

            <mat-form-field appearance="fill" class="full-width">
              <mat-label>Текущий пароль</mat-label>
              <input matInput [type]="hideOld ? 'password' : 'text'" formControlName="oldPassword">
              <button mat-icon-button matSuffix (click)="hideOld = !hideOld" type="button">
                <mat-icon>{{ hideOld ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
            </mat-form-field>

            <mat-form-field appearance="fill" class="full-width">
              <mat-label>Новый пароль</mat-label>
              <input matInput [type]="hideNew ? 'password' : 'text'" formControlName="newPassword">
              <button mat-icon-button matSuffix (click)="hideNew = !hideNew" type="button">
                <mat-icon>{{ hideNew ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              <mat-error *ngIf="passwordForm.get('newPassword')?.hasError('minlength')">Минимум 6 символов</mat-error>
            </mat-form-field>

            <button mat-raised-button class="btn-primary full-width" type="submit" [disabled]="passwordForm.invalid || isLoading">
              {{ isLoading ? 'Сохранение...' : 'Сменить пароль' }}
            </button>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .profile-container { padding: 24px; max-width: 600px; margin: 0 auto; color: #e0e0e0; }
    h2 { font-size: 28px; color: #fff; margin-bottom: 24px; }
    .profile-card { background: rgba(16, 6, 28, 0.7); border: 1px solid #3a2a5c; padding: 24px; border-radius: 16px; }
    .full-width { width: 100%; margin-bottom: 16px; }
  `]
})
export class ProfileComponent implements OnInit {
  passwordForm: FormGroup;
  isLoading = false;
  hideOld = true;
  hideNew = true;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private notification: NotificationService,
    private authService: AuthService
  ) {
    this.passwordForm = this.fb.group({
      oldPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  ngOnInit(): void {}

  onChangePassword(): void {
    if (this.passwordForm.invalid) return;

    this.isLoading = true;
    this.userService.changePassword(this.passwordForm.value).subscribe({
      next: () => {
        this.notification.showSuccess('Пароль успешно изменен');
        this.passwordForm.reset();
        this.isLoading = false;
      },
      error: (err: any) => {
        this.notification.showError(err.error?.message || 'Ошибка смены пароля');
        this.isLoading = false;
      }
    });
  }
}
