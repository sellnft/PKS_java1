import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap, throwError } from 'rxjs';
import {UserMe, UserRole} from '../models/user.model';

export interface LoginRequest {
  login: string;
  password: string;
}

export interface RegisterRequest {
  login: string;
  password: string;
  fio: string;
  email: string;
}

export interface AuthResponse {
  access: string;
  refresh: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = '/api/users'; // ← изменил с /api/auth
  private accessTokenKey = 'access_token';
  private refreshTokenKey = 'refresh_token';

  private isLoggedInSubject = new BehaviorSubject<boolean>(this.hasTokens());
  isLoggedIn$ = this.isLoggedInSubject.asObservable();

  private currentUserSubject = new BehaviorSubject<UserMe | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, request).pipe(
      tap(response => {
        this.saveTokens(response.access, response.refresh);
        this.isLoggedInSubject.next(true);
      })
    );
  }

  register(request: RegisterRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, request);
  }

  refreshToken(): Observable<AuthResponse> {
    const refresh = this.getRefreshToken();
    if (!refresh) {
      return throwError(() => new Error('No refresh token'));
    }
    return this.http.post<AuthResponse>(`${this.apiUrl}/login/refresh`, { refresh }).pipe(
      tap(response => {
        this.saveTokens(response.access, response.refresh);
      })
    );
  }

  getCurrentUser(): Observable<UserMe> {
    return this.http.get<UserMe>(`${this.apiUrl}/me`).pipe(
      tap(user => this.currentUserSubject.next(user))
    );
  }

  getCurrentUserSync(): UserMe | null {
    return this.currentUserSubject.value;
  }

  saveTokens(access: string, refresh: string): void {
    localStorage.setItem(this.accessTokenKey, access);
    localStorage.setItem(this.refreshTokenKey, refresh);
  }

  getAccessToken(): string | null {
    return localStorage.getItem(this.accessTokenKey);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(this.refreshTokenKey);
  }

  hasTokens(): boolean {
    return !!this.getAccessToken() && !!this.getRefreshToken();
  }

  logout(): void {
    localStorage.removeItem(this.accessTokenKey);
    localStorage.removeItem(this.refreshTokenKey);
    this.currentUserSubject.next(null);
    this.isLoggedInSubject.next(false);
    this.router.navigate(['/login']);
  }

  getPasswordAgeDays(passwordUpdateDate?: string): number | null {
    if (!passwordUpdateDate) return null;
    const updateDate = new Date(passwordUpdateDate);
    const now = new Date();
    const diffMs = now.getTime() - updateDate.getTime();
    return Math.floor(diffMs / (1000 * 60 * 60 * 24));
  }

  hasRole(role: UserRole): boolean {
    const user = this.currentUserSubject.value;
    return user?.role === role;
  }

  isAdmin(): boolean {
    return this.hasRole('ADMIN');
  }

  isEmployee(): boolean {
    return this.hasRole('EMPLOYEE') || this.hasRole('ADMIN');
  }
  validateExistance(request: { login: string; email: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/register/validate-existance`, request);
  }
}
