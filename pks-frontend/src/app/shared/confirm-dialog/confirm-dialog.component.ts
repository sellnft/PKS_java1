import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ data.title }}</h2>
    <mat-dialog-content>
      <p>{{ data.message }}</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-stroked-button class="btn-secondary" (click)="ref.close(false)">
        {{ data.cancelText || 'Отмена' }}
      </button>
      <button mat-raised-button class="btn-primary" (click)="ref.close(true)">
        {{ data.confirmText || 'Подтвердить' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    :host { color: #e0e0e0; }
    h2 { font-size: 24px; }
    p { font-size: 18px; }
    mat-dialog-actions { gap: 12px; padding-bottom: 8px; }
  `]
})
export class ConfirmDialogComponent {
  constructor(
    public ref: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData
  ) {}
}
