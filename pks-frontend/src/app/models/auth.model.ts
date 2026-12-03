export interface UserLoginRequest {
  login: string;
  password: string;
}

export interface UserRegisterRequest {
  login: string;
  password: string;
  fio: string;
  email: string;
}

export interface UserValidationRequest {
  login: string;
  email: string;
}

export interface UserLoginResponse {
  access: string;
  refresh: string;
}

export interface UserRegisterResponse {
  id: number;
  login: string;
  fio: string;
  email: string;
  role: 'USER' | 'EMPLOYEE' | 'ADMIN';
}
