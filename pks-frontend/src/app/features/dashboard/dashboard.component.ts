import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { AnnouncementService } from '../../services/announcement.service';
import { Announcement, AnnouncementStatus } from '../../models/announcement.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule],
  template: `
    <div class="dashboard-container">
      <h2>Аналитика заявок</h2>

      <div class="stats-grid">
        <!-- Всего -->
        <div class="stat-card total">
          <mat-icon>inbox</mat-icon>
          <div class="stat-info">
            <span class="stat-value">{{ total }}</span>
            <span class="stat-label">Всего заявок</span>
          </div>
        </div>

        <!-- В ожидании -->
        <div class="stat-card pending">
          <mat-icon>hourglass_empty</mat-icon>
          <div class="stat-info">
            <span class="stat-value">{{ pending }}</span>
            <span class="stat-label">Ожидают</span>
          </div>
        </div>

        <!-- В работе -->
        <div class="stat-card in-progress">
          <mat-icon>build</mat-icon>
          <div class="stat-info">
            <span class="stat-value">{{ inProgress }}</span>
            <span class="stat-label">В работе</span>
          </div>
        </div>

        <!-- Завершено -->
        <div class="stat-card done">
          <mat-icon>check_circle</mat-icon>
          <div class="stat-info">
            <span class="stat-value">{{ done }}</span>
            <span class="stat-label">Завершено</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container { padding: 24px; color: #e0e0e0; }
    h2 { font-size: 28px; color: #fff; margin-bottom: 24px; }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 24px;
    }

    .stat-card {
      display: flex;
      align-items: center;
      gap: 20px;
      padding: 24px;
      border-radius: 16px;
      background-color: rgba(16, 6, 28, 0.7);
      border: 1px solid #3a2a5c;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    }

    .stat-card mat-icon { font-size: 48px; width: 48px; height: 48px; }

    .stat-info { display: flex; flex-direction: column; }
    .stat-value { font-size: 32px; font-weight: 700; color: #fff; }
    .stat-label { font-size: 16px; color: #9e9e9e; }

    /* Цвета */
    .total mat-icon { color: #bb86fc; }
    .pending mat-icon { color: #ffc107; }
    .in-progress mat-icon { color: #64b5f6; }
    .done mat-icon { color: #94dc97; }
  `]
})
export class DashboardComponent implements OnInit {
  total = 0;
  pending = 0;
  inProgress = 0;
  done = 0;

  constructor(private announcementService: AnnouncementService) {}

  ngOnInit(): void {
    this.announcementService.getAll().subscribe({
      next: (announcements: Announcement[]) => {
        this.total = announcements.length;
        this.pending = announcements.filter(a => a.status === 'PENDING').length;
        this.inProgress = announcements.filter(a => a.status === 'IN_PROGRESS').length;
        this.done = announcements.filter(a => a.status === 'DONE').length;
      }
    });
  }
}
