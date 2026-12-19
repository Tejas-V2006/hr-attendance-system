import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { Department } from '../models/department.model';
import { environment } from '../../../../environments/environment';
import { handleHttpError } from './api-error.helper';

@Injectable({
  providedIn: 'root'
})
export class DepartmentService {
  private readonly baseUrl = `${environment.apiUrl}/departments`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Department[]> {
    return this.http.get<Department[]>(this.baseUrl).pipe(catchError(handleHttpError));
  }

  getById(id: number): Observable<Department> {
    return this.http.get<Department>(`${this.baseUrl}/${id}`).pipe(catchError(handleHttpError));
  }

  create(department: Department): Observable<Department> {
    return this.http.post<Department>(this.baseUrl, department).pipe(catchError(handleHttpError));
  }

  update(id: number, department: Department): Observable<Department> {
    return this.http
      .put<Department>(`${this.baseUrl}/${id}`, department)
      .pipe(catchError(handleHttpError));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(catchError(handleHttpError));
  }
}
