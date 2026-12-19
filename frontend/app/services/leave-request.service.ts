import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { LeaveRequest, LeaveReviewPayload } from '../models/leave-request.model';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LeaveRequestService {
  private readonly baseUrl = `${environment.apiUrl}/leave-requests`;

  constructor(private http: HttpClient) {}

  private formatError(err: unknown): Observable<never> {
    if (err instanceof HttpErrorResponse) {
      const backendMessage =
        typeof err.error === 'string'
          ? err.error
          : err.error && typeof err.error === 'object' && 'message' in err.error
          ? String((err.error as { message?: unknown }).message || '')
          : '';
      const message =
        backendMessage ||
        err.message ||
        `Request failed with status ${err.status}`;
      return throwError(() => new Error(message));
    }

    if (err instanceof Error) {
      return throwError(() => err);
    }

    return throwError(() => new Error('Unexpected error communicating with server.'));
  }

  getAll(employeeId?: number): Observable<LeaveRequest[]> {
    let params = new HttpParams();
    if (employeeId !== undefined && employeeId !== null) {
      params = params.set('employeeId', String(employeeId));
    }
    return this.http
      .get<LeaveRequest[]>(this.baseUrl, { params })
      .pipe(catchError((err) => this.formatError(err)));
  }

  getById(id: number): Observable<LeaveRequest> {
    return this.http
      .get<LeaveRequest>(`${this.baseUrl}/${id}`)
      .pipe(catchError((err) => this.formatError(err)));
  }

  create(request: LeaveRequest): Observable<LeaveRequest> {
    return this.http
      .post<LeaveRequest>(this.baseUrl, request)
      .pipe(catchError((err) => this.formatError(err)));
  }

  update(id: number, request: LeaveRequest): Observable<LeaveRequest> {
    return this.http
      .put<LeaveRequest>(`${this.baseUrl}/${id}`, request)
      .pipe(catchError((err) => this.formatError(err)));
  }

  review(id: number, payload: LeaveReviewPayload): Observable<LeaveRequest> {
    return this.getById(id).pipe(
      catchError((err) => this.formatError(err))
    );
  }

  delete(id: number): Observable<void> {
    return this.http
      .delete<void>(`${this.baseUrl}/${id}`)
      .pipe(catchError((err) => this.formatError(err)));
  }
}
