import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Announcement,
  AnnouncementDetail,
  AnnouncementCreateRequest,
  AnnouncementStatus
} from '../models/announcement.model';

@Injectable({ providedIn: 'root' })
export class AnnouncementService {
  private apiUrl = '/api/announcements';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Announcement[]> {
    return this.http.get<Announcement[]>(`${this.apiUrl}/all`);
  }

  getById(id: number): Observable<AnnouncementDetail> {
    return this.http.get<AnnouncementDetail>(`${this.apiUrl}/get/${id}`);
  }

  create(request: AnnouncementCreateRequest): Observable<Announcement> {
    return this.http.post<Announcement>(`${this.apiUrl}/create`, request);
  }

  setEmployee(id: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}/setEmployee`, {});
  }

  updateStatus(id: number, status: AnnouncementStatus, comment?: string): Observable<Announcement> {
    let params = new HttpParams().set('status', status);
    if (comment) params = params.set('comment', comment);
    return this.http.patch<Announcement>(`${this.apiUrl}/${id}/status`, {}, { params });
  }

  cancel(id: number, comment: string): Observable<Announcement> {
    return this.updateStatus(id, 'CANCELLED', comment);
  }
}
