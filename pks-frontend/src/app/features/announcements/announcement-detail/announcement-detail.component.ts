import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { AnnouncementService } from '../../../services/announcement.service';
import { AnnouncementDetail, AnnouncementStatus, STATUS_LABELS } from '../../../models/announcement.model';
import { NotificationService } from '../../../services/notification.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-announcement-detail',
  standalone: true,
  imports: [
    CommonModule, RouterLink, FormsModule, MatIconModule,
    MatButtonModule, MatInputModule, MatFormFieldModule, MatSelectModule
  ],
  template: `
    <div class="page-container">

      <!-- Шапка с кнопкой назад -->
      <div class="page-header">
        <button mat-stroked-button class="btn-secondary back-btn" routerLink="/app/announcements">
          <mat-icon>arrow_back</mat-icon> Назад к списку
        </button>
      </div>

      @if (announcement) {
        <div class="content-wrapper">

          <!-- Основная карточка с информацией -->
          <div class="info-card">
            <div class="title-row">
              <h1>{{ announcement.title }} <span class="ticket-id">#{{ announcement.id }}</span></h1>
              <span class="status-badge" [ngClass]="'status-' + announcement.status.toLowerCase()">
                {{ statusLabels[announcement.status] }}
              </span>
            </div>

            <div class="meta-info">
              <p><strong>Категория:</strong> {{ announcement.category }}</p>
              <p><strong>Дата:</strong> {{ announcement.createdAt | date:'dd.MM.yyyy HH:mm' }}</p>
              <p><strong>Автор:</strong> {{ announcement.authorFio }}</p>
              <p><strong>Исполнитель:</strong> {{ announcement.employeeFio }}</p>
            </div>

            <hr class="divider">

            <div class="description-block">
              <h3>Описание проблемы</h3>
              <p>{{ announcement.description }}</p>
            </div>
          </div>

          <!-- Блок управления статусом и комментариями -->
          <div class="action-card">
            <h3>Действия по заявке</h3>

            <div class="status-selector">
              <mat-form-field appearance="fill" class="full-width">
                <mat-label>Изменить статус</mat-label>
                <mat-select [(ngModel)]="selectedStatus">
                  @for (status of availableStatuses; track status) {
                    <mat-option [value]="status">{{ statusLabels[status] }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>
            </div>

            <mat-form-field appearance="fill" class="full-width">
              <mat-label>Добавить комментарий</mat-label>
              <textarea matInput [(ngModel)]="newComment" rows="4" placeholder="Напишите ваш ответ или причину смены статуса..."></textarea>
            </mat-form-field>

            <div class="action-buttons">
              <button mat-raised-button class="btn-primary" (click)="updateTicket()" [disabled]="isLoading">
                <mat-icon>save</mat-icon> Применить изменения
              </button>
            </div>
          </div>

          <!-- История комментариев -->
          @if (announcement.comment) {
            <div class="history-card">
              <h3>История сообщений</h3>
              <div class="messages-list">
                @for (msg of announcement.comment.split('\n\n'); track msg) {
                  <div class="message-bubble">
                    <p>{{ msg }}</p>
                  </div>
                }
              </div>
            </div>
          }

        </div>
      }
    </div>
  `,
  styles: [`
    .page-container {
      max-width: 900px;
      margin: 0 auto;
      padding: 24px;
      color: #e0e0e0;
    }

    .page-header {
      margin-bottom: 24px;
    }

    .content-wrapper {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    /* Карточки */
    .info-card, .action-card, .history-card {
      background-color: rgba(16, 6, 28, 0.7);
      border: 1px solid #3a2a5c;
      border-radius: 16px;
      padding: 32px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    }

    /* Заголовок и статус */
    .title-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      margin-bottom: 24px;
    }

    h1 {
      margin: 0;
      font-size: 28px;
      color: #fff;
      line-height: 1.3;
    }

    .ticket-id {
      color: #bb86fc;
      font-size: 20px;
      font-weight: 600;
    }

    /* Мета-информация */
    .meta-info p {
      margin: 6px 0;
      font-size: 16px;
      color: #b0a8c0;
    }
    .meta-info strong {
      color: #e0e0e0;
      font-weight: 500;
    }

    .divider {
      border: none;
      border-top: 1px solid #3a2a5c;
      margin: 24px 0;
    }

    /* Описание */
    .description-block h3, .action-card h3, .history-card h3 {
      font-size: 18px;
      color: #bb86fc;
      margin-top: 0;
      margin-bottom: 12px;
    }

    .description-block p {
      font-size: 17px;
      line-height: 1.6;
      white-space: pre-wrap;
      margin: 0;
      color: #e0e0e0;
    }

    /* Управление */
    .status-selector {
      margin-bottom: 16px;
    }

    .full-width {
      width: 100%;
    }

    .action-buttons {
      display: flex;
      justify-content: flex-end;
      margin-top: 16px;
    }

    /* История сообщений */
    .messages-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-top: 16px;
    }

    .message-bubble {
      background: rgba(255, 255, 255, 0.05);
      padding: 16px;
      border-radius: 0 12px 12px 12px;
      border-left: 4px solid #6026a1;
    }

    .message-bubble p {
      margin: 0;
      font-size: 16px;
      line-height: 1.5;
      white-space: pre-wrap;
    }

    /* Статусы */
    .status-badge {
      padding: 6px 16px;
      border-radius: 20px;
      font-size: 14px;
      font-weight: 600;
      white-space: nowrap;
    }
    .status-pending { background-color: rgba(255, 193, 7, 0.2); color: #ffc107; border: 1px solid rgba(255, 193, 7, 0.4); }
    .status-in_progress { background-color: rgba(33, 150, 243, 0.2); color: #64b5f6; border: 1px solid rgba(33, 150, 243, 0.4); }
    .status-done { background-color: rgba(76, 175, 80, 0.2); color: #94dc97; border: 1px solid rgba(76, 175, 80, 0.4); }
    .status-cancelled { background-color: rgba(207, 102, 121, 0.2); color: #cf6679; border: 1px solid rgba(207, 102, 121, 0.4); }
  `]
})
export class AnnouncementDetailComponent implements OnInit {
  announcement?: AnnouncementDetail;
  statusLabels = STATUS_LABELS;

  // Все возможные статусы для выпадающего списка
  availableStatuses: AnnouncementStatus[] = ['PENDING', 'IN_PROGRESS', 'DONE', 'CANCELLED'];

  selectedStatus: AnnouncementStatus = 'PENDING';
  newComment = '';
  isLoading = false;

  constructor(
    private route: ActivatedRoute,
    private service: AnnouncementService,
    private router: Router,
    private notification: NotificationService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadAnnouncement();
  }

  loadAnnouncement(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.service.getById(id).subscribe({
      next: (a) => {
        this.announcement = a;
        this.selectedStatus = a.status; // При загрузке устанавливаем текущий статус в селект
      },
      error: () => this.router.navigate(['/app/announcements'])
    });
  }

  updateTicket(): void {
    if (!this.announcement) return;

    // Проверка: если выбран DONE или CANCELLED, нужен комментарий
    if ((this.selectedStatus === 'DONE' || this.selectedStatus === 'CANCELLED')
      && !this.newComment.trim()) {
      this.notification.showError('Для завершения или отмены заявки необходимо написать комментарий!');
      return;
    }

    this.isLoading = true;

    // Отправляем новый статус и комментарий.
    // На бэке комментарий дописывается к старому.
    this.service.updateStatus(this.announcement.id, this.selectedStatus, this.newComment).subscribe({
      next: () => {
        this.notification.showSuccess('Заявка обновлена');
        this.isLoading = false;
        this.newComment = ''; // Очищаем поле
        this.loadAnnouncement(); // Обновляем данные на странице
      },
      error: (err) => {
        this.isLoading = false;
        this.notification.showError(err.error?.message || 'Ошибка обновления заявки');
      }
    });
  }
}
