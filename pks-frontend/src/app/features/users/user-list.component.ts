import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { UserService } from '../../services/user.service'; // Проверь путь, если сервис в другой папке
import { NotificationService } from '../../services/notification.service';
import { UserListItem } from '../../models/user.model';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component'; // Подгони путь, если надо

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatTooltipModule,
    MatDialogModule // <-- Добавили для модалки
  ],
  template: `
    <div class="admin-container">
      <h2>Управление пользователями</h2>

      <div class="table-card">
        <table mat-table [dataSource]="users" class="full-width-table">

          <!-- ID -->
          <ng-container matColumnDef="id">
            <th mat-header-cell *matHeaderCellDef> ID </th>
            <td mat-cell *matCellDef="let user"> {{ user.id }} </td>
          </ng-container>

          <!-- ФИО / Логин -->
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef> Пользователь </th>
            <td mat-cell *matCellDef="let user">
              <div class="user-info-cell">
                <span class="user-fio">{{ user.fio }}</span>
                <span class="user-login">@{{ user.login }}</span>
              </div>
            </td>
          </ng-container>

          <!-- Роль -->
          <ng-container matColumnDef="role">
            <th mat-header-cell *matHeaderCellDef> Роль </th>
            <td mat-cell *matCellDef="let user">
              <span class="role-badge" [ngClass]="'role-' + user.role.toLowerCase()">
                {{ getRoleLabel(user.role) }}
              </span>
            </td>
          </ng-container>

          <!-- Статус -->
          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef> Статус </th>
            <td mat-cell *matCellDef="let user">
              <span class="status-badge" [class.active]="user.isActive" [class.blocked]="!user.isActive">
                {{ user.isActive ? 'Активен' : 'Заблокирован' }}
              </span>
            </td>
          </ng-container>

          <!-- Действия -->
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef> Действия </th>
            <td mat-cell *matCellDef="let user">
              @if (user.isActive) {
                <button mat-icon-button color="warn" matTooltip="Заблокировать" (click)="confirmToggleBlock(user)">
                  <mat-icon>block</mat-icon>
                </button>
              } @else {
                <button mat-icon-button color="primary" matTooltip="Разблокировать" (click)="confirmToggleBlock(user)">
                  <mat-icon>lock_open</mat-icon>
                </button>
              }
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .admin-container { padding: 24px; color: #e0e0e0; }
    h2 { font-size: 28px; color: #fff; margin-bottom: 24px; }

    .table-card {
      background-color: rgba(16, 6, 28, 0.7);
      border: 1px solid #3a2a5c;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    }

    table { width: 100%; background: transparent !important; }

    th {
      font-size: 16px !important;
      color: #bb86fc !important;
      font-weight: 600;
      background-color: rgba(96, 38, 161, 0.15) !important;
    }

    td {
      font-size: 16px;
      color: #e0e0e0;
      border-bottom: 1px solid #2a2a4a !important;
    }

    .user-info-cell { display: flex; flex-direction: column; }
    .user-fio { font-weight: 500; color: #fff; }
    .user-login { font-size: 13px; color: #9e9e9e; }

    .role-badge {
      padding: 4px 10px; border-radius: 12px; font-size: 13px; font-weight: 600;
    }
    .role-admin { background: rgba(207, 102, 121, 0.2); color: #cf6679; border: 1px solid rgba(207, 102, 121, 0.4); }
    .role-employee { background: rgba(33, 150, 243, 0.2); color: #64b5f6; border: 1px solid rgba(33, 150, 243, 0.4); }
    .role-user { background: rgba(76, 175, 80, 0.2); color: #94dc97; border: 1px solid rgba(76, 175, 80, 0.4); }

    .status-badge {
      padding: 4px 10px; border-radius: 12px; font-size: 13px; font-weight: 600;
    }
    .status-badge.active { background: rgba(76, 175, 80, 0.15); color: #94dc97; }
    .status-badge.blocked { background: rgba(207, 102, 121, 0.15); color: #cf6679; }
  `]
})
export class UserListComponent implements OnInit {
  users: UserListItem[] = [];
  displayedColumns = ['id', 'name', 'role', 'status', 'actions'];

  constructor(
    private userService: UserService,
    private notification: NotificationService,
    private dialog: MatDialog // <-- Внедрили MatDialog
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.userService.getAllUsers().subscribe({
      next: (response: any) => {
        // Смотрим, что возвращает бэк. Если обертка { users: [...] }, то берем users
        this.users = response.users || response;
      },
      error: (err: any) => {
        this.notification.showError('Ошибка загрузки пользователей');
        console.error(err);
      }
    });
  }

  // Показываем модалку перед блокировкой/разблокировкой
  confirmToggleBlock(user: UserListItem): void {
    const actionText = user.isActive ? 'заблокировать' : 'разблокировать';

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: user.isActive ? 'Блокировка пользователя' : 'Разблокировка пользователя',
        message: `Вы уверены, что хотите ${actionText} пользователя ${user.fio} (@${user.login})?`,
        confirmText: user.isActive ? 'Заблокировать' : 'Разблокировать',
        cancelText: 'Отмена'
      }
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.doToggleBlock(user);
      }
    });
  }

  // Сам запрос на бэк
  doToggleBlock(user: UserListItem): void {
    const request$ = user.isActive
      ? this.userService.blockUser(user.id)
      : this.userService.unblockUser(user.id);

    request$.subscribe({
      next: () => {
        const msg = user.isActive ? 'Пользователь заблокирован' : 'Пользователь разблокирован';
        this.notification.showSuccess(msg);
        this.loadUsers(); // Перезапрашиваем список, чтобы обновить статус
      },
      error: (err: any) => {
        this.notification.showError(err.error?.message || 'Ошибка выполнения действия');
      }
    });
  }

  getRoleLabel(role: string): string {
    const map: Record<string, string> = { 'ADMIN': 'Админ', 'EMPLOYEE': 'Сотрудник', 'USER': 'Клиент' };
    return map[role] || role;
  }
}
