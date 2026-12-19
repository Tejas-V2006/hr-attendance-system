import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { Attendance } from '../models/attendance.model';
import { environment } from '../../../../environments/environment';

export interface AttendanceFilterParams {
  employeeId?: number;
  month?: string;
  date?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AttendanceService {
  private readonly baseUrl = `${environment.apiUrl}/attendance`;

  constructor(private http: HttpClient) {}

  private handleError(error: HttpErrorResponse): Observable<never> {
    const message =
      error.error?.message ||
      error.message ||
      `Request failed with status ${error.status}`;
    return throwError(() => new Error(message));
  }

  getAll(filters?: AttendanceFilterParams): Observable<Attendance[]> {
    let params = new HttpParams();
    if (filters?.employeeId !== undefined && filters?.employeeId !== null) {
      params = params.set('employeeId', String(filters.employeeId));
    }
    if (filters?.month) {
      params = params.set('month', filters.month);
    }
    if (filters?.date) {
      params = params.set('date', filters.date);
    }
    return this.http
      .get<Attendance[]>(this.baseUrl, { params })
      .pipe(catchError((err) => this.handleError(err)));
  }

  create(attendance: Attendance): Observable<Attendance> {
    return this.http
      .post<Attendance>(this.baseUrl, attendance)
      .pipe(catchError((err) => this.handleError(err)));
  }

  delete(id: number): Observable<void> {
    return this.http
      .delete<void>(`${this.baseUrl}/${id}`)
      .pipe(catchError((err) => this.handleError(err)));
  }
}