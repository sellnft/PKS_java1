export type AnnouncementStatus = 'PENDING' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED';

export interface Announcement {
  id: number;
  category: string;
  title: string;
  description: string;
  status: AnnouncementStatus;
  comment: string | null;
}

export interface AnnouncementDetail {
  id: number;
  category: string;
  title: string;
  description: string;
  status: AnnouncementStatus;
  createdAt: string;
  authorFio: string;
  employeeFio: string;
  comment: string | null;
}

export interface AnnouncementCreateRequest {
  category: string;
  title: string;
  description: string;
}

export const ANNOUNCEMENT_CATEGORIES: string[] = [
  'Заявка на разработку',
  'Заявка на обслуживание',
  'Консультация',
  'Ошибка / баг',
  'Доступ и права',
  'Настройка оборудования',
  'Установка ПО',
  'Восстановление данных',
  'Обучение пользователя',
  'Прочее'
];

export const STATUS_LABELS: Record<AnnouncementStatus, string> = {
  PENDING: 'Открыта',
  IN_PROGRESS: 'В работе',
  DONE: 'Решена',
  CANCELLED: 'Отменена'
};
