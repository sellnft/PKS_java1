import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../services/auth.service';
import { UserMe } from '../../models/user.model';
import { AnnouncementFormComponent } from '../../features/announcements/announcement-form/announcement-form.component';
import {MatDialog, MatDialogModule} from '@angular/material/dialog';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, MatIconModule, MatButtonModule, MatSnackBarModule, MatDialogModule],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss'
})
export class MainLayoutComponent implements OnInit {
  currentUser: UserMe | null = null;

  constructor(
    private router: Router,
    private authService: AuthService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    // Всегда загружаем пользователя при инициализации layout
    this.authService.getCurrentUser().subscribe({
      next: (user) => {
        this.currentUser = user;

        // Проверяем пароль только здесь
        const days = this.authService.getPasswordAgeDays(user.passwordUpdateDate);
        if (days !== null && days > 30) {
          this.snackBar.open(
            `Пароль не менялся ${days} дней. Рекомендуется сменить пароль.`,
            'Понятно',
            {
              duration: 8000,
              panelClass: ['snack-warning'],
              horizontalPosition: 'center',
              verticalPosition: 'top'
            }
          );
        }
      },
      error: (err) => {
        console.error('Не удалось загрузить пользователя:', err);
        // Если не удалось — пробуем получить из localStorage или показываем заглушку
        this.currentUser = {
          id: 0,
          login: 'Пользователь',
          fio: '',
          email: '',
          role: 'USER',
          isActive: true,
          passwordUpdateDate: ''
        };
      }
    });
  }

  openCreateDialog(): void {
    const dialogRef = this.dialog.open(AnnouncementFormComponent, {
      width: '800px',
      maxHeight: '90vh',
      panelClass: 'custom-dialog-container',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // Если пользователь успешно создал заявку (result === true)
        // Нам нужно заставить список обновиться.
        // Самый простой способ без сложных стейт-менеджеров:
        // перезагрузить текущий маршрут, если мы на списке, или перейти на него.
        if (this.router.url.includes('/app/announcements') && !this.router.url.includes('/new')) {
          // Если мы уже на странице списка, просто "перезагружаем" её
          const currentUrl = this.router.url;
          this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
            this.router.navigate([currentUrl]);
          });
        } else {
          // Если мы на другой странице (например, в профиле), переходим к списку
          this.router.navigate(['/app/announcements']);
        }
      }
    });
  }

  isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  isEmployee(): boolean {
    return this.authService.isEmployee();
  }

  get userDisplayName(): string {
    return this.currentUser?.fio || this.currentUser?.login || 'Пользователь';
  }

  get userRole(): string {
    const roleMap: Record<string, string> = {
      'ADMIN': 'Администратор',
      'EMPLOYEE': 'Сотрудник',
      'USER': 'Пользователь'
    };
    return roleMap[this.currentUser?.role || ''] || '';
  }

  logout(): void {
    this.authService.logout();
  }
}
