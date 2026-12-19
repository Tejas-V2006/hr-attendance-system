import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { LeaveType } from '../models/leave-type.model';
import { environment } from '../../../../environments/environment';
import { handleHttpError } from './api-error.helper';

@Injectable({
  providedIn: 'root'
})
export class LeaveTypeService {
  private readonly baseUrl = `${environment.apiUrl}/leave-types`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<LeaveType[]> {
    return this.http.get<LeaveType[]>(this.baseUrl).pipe(catchError(handleHttpError));
  }

  getById(id: number): Observable<LeaveType> {
    return this.http.get<LeaveType>(`${this.baseUrl}/${id}`).pipe(catchError(handleHttpError));
  }

  create(leaveType: LeaveType): Observable<LeaveType> {
    return this.http.post<LeaveType>(this.baseUrl, leaveType).pipe(catchError(handleHttpError));
  }

  update(id: number, leaveType: LeaveType): Observable<LeaveType> {
    return this.http
      .put<LeaveType>(`${this.baseUrl}/${id}`, leaveType)
      .pipe(catchError(handleHttpError));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(catchError(handleHttpError));
  }
}
