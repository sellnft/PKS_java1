export type UserRole = 'USER' | 'EMPLOYEE' | 'ADMIN';

export interface UserMe {
  id: number;
  login: string;
  fio: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  passwordUpdateDate: string;
}
export interface UserListItem {
  id: number;
  login: string;
  fio: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}
export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}
