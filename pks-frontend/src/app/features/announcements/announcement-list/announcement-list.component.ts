import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AnnouncementService } from '../../../services/announcement.service';
import { Announcement, AnnouncementStatus, STATUS_LABELS } from '../../../models/announcement.model';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/confirm-dialog/confirm-dialog.component';
import { NotificationService } from '../../../services/notification.service';
import {AuthService} from '../../../services/auth.service';
import {AnnouncementFormComponent} from '../announcement-form/announcement-form.component';

@Component({
  selector: 'app-announcement-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatIconModule, MatButtonModule, MatSelectModule,
    MatFormFieldModule, MatInputModule, MatTableModule, MatSortModule,
    MatPaginatorModule, MatTooltipModule, MatDialogModule
  ],
  templateUrl: './announcement-list.component.html',
  styleUrl: './announcement-list.component.scss'
})
export class AnnouncementListComponent implements OnInit {
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  announcements: Announcement[] = [];
  filtered: Announcement[] = [];
  displayedColumns = ['id', 'title', 'category', 'status', 'createdAt', 'actions'];

  search = '';
  statusFilter: AnnouncementStatus | 'ALL' = 'ALL';
  loading = false;

  statuses: (AnnouncementStatus | 'ALL')[] = ['ALL', 'PENDING', 'IN_PROGRESS', 'DONE', 'CANCELLED'];
  statusLabels = STATUS_LABELS;

  constructor(
    private service: AnnouncementService,
    private router: Router,
    private dialog: MatDialog,
    private notification: NotificationService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.service.getAll().subscribe({
      next: (data) => {
        this.announcements = data.map(a => ({ ...a, createdAt: '' })); // createdAt нет в ResponseDto — см. примечание
        this.applyFilter();
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  applyFilter(): void {
    let result = this.announcements;

    if (this.statusFilter !== 'ALL') {
      result = result.filter(a => a.status === this.statusFilter);
    }

    if (this.search.trim()) {
      const q = this.search.toLowerCase();
      result = result.filter(a =>
        a.title.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        String(a.id).includes(q)
      );
    }

    this.filtered = result;

    if (this.sort && this.paginator) {
      this.filtered = this.sortData(this.filtered);
      this.paginator.length = this.filtered.length;
      this.paginator.firstPage();
    }
  }

  private sortData(data: Announcement[]): Announcement[] {
    if (!this.sort.active) return data;
    const active = this.sort.active as keyof Announcement;
    const dir = this.sort.direction;
    return [...data].sort((a, b) => {
      const av = a[active];
      const bv = b[active];

      // Обработка null значений
      if (av == null && bv == null) return 0;
      if (av == null) return dir === 'asc' ? -1 : 1;
      if (bv == null) return dir === 'asc' ? 1 : -1;

      if (av < bv) return dir === 'asc' ? -1 : 1;
      if (av > bv) return dir === 'asc' ? 1 : -1;
      return 0;
    });
  }

  getStatusLabel(status: AnnouncementStatus | 'ALL'): string {
    if (status === 'ALL') return 'Все заявки';
    return this.statusLabels[status];
  }

  onSortChange(): void {
    this.applyFilter();
  }

  openAnnouncement(row: Announcement): void {
    this.router.navigate(['/app/announcements', row.id]);
  }

  takeInWork(row: Announcement, event: Event): void {
    event.stopPropagation();
    this.service.setEmployee(row.id).subscribe({
      next: () => {
        this.notification.showSuccess('Заявка взята в работу');
        this.load();
      }
    });
  }

  cancelAnnouncement(row: Announcement, event: Event): void {
    event.stopPropagation();
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Отмена заявки',
        message: `Вы уверены, что хотите отменить заявку «${row.title}»?`,
        confirmText: 'Отменить заявку',
        cancelText: 'Назад'
      }
    });
    ref.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.service.cancel(row.id, 'Отменена пользователем').subscribe({
          next: () => {
            this.notification.showSuccess('Заявка отменена');
            this.load();
          }
        });
      }
    });
  }
  openCreateDialog(): void {
    const dialogRef = this.dialog.open(AnnouncementFormComponent, {
      width: '800px',
      maxHeight: '90vh',
      panelClass: 'custom-dialog-container', // чтобы стилизовать
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.load(); // Обновляем список после создания
      }
    });
  }
}
