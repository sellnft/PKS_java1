import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const authService = inject(AuthService);
  const notification = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'Произошла неизвестная ошибка';

      if (error.status === 0) {
        message = 'Сервер недоступен. Проверьте подключение.';
      } else if (error.error && typeof error.error === 'object' && error.error.message) {
        // Бек возвращает {status, message} — берём message
        message = error.error.message;
      } else if (typeof error.error === 'string') {
        message = error.error;
      } else {
        switch (error.status) {
          case 401:
            message = 'Сессия истекла. Войдите заново.';
            authService.logout();
            router.navigate(['/login']);
            break;
          case 403:
            message = 'Недостаточно прав для этого действия.';
            break;
          case 404:
            message = 'Ресурс не найден.';
            break;
          case 409:
            message = error.error?.message || 'Конфликт данных.';
            break;
          case 500:
            message = 'Ошибка на сервере.';
            break;
        }
      }

      notification.showError(message);
      return throwError(() => error);
    })
  );
};
