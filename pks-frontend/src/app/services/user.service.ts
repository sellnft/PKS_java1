import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {ChangePasswordRequest, UserListItem} from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private apiUrl = '/api/users';

  constructor(private http: HttpClient) {}

  getAllUsers(): Observable<any> { // Если на бэке обертка, укажи её тип
    return this.http.get<any>(`${this.apiUrl}/all`);
  }

  blockUser(id: number): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/${id}/block`, {});
  }

  unblockUser(id: number): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/${id}/unblock`, {});
  }
  changePassword(data: ChangePasswordRequest): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/changePassword`, data);
  }
}
