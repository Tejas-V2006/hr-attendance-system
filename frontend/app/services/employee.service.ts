import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { Employee } from '../models/employee.model';
import { environment } from '../../../../environments/environment';
import { handleHttpError } from './api-error.helper';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private readonly baseUrl = `${environment.apiUrl}/employees`;

  constructor(private http: HttpClient) {}

  getAll(departmentId?: number): Observable<Employee[]> {
    let params = new HttpParams();
    if (departmentId !== undefined && departmentId !== null) {
      params = params.set('departmentId', String(departmentId));
    }
    return this.http.get<Employee[]>(this.baseUrl, { params }).pipe(catchError(handleHttpError));
  }

  getById(id: number): Observable<Employee> {
    return this.http.get<Employee>(`${this.baseUrl}/${id}`).pipe(catchError(handleHttpError));
  }

  create(employee: Employee): Observable<Employee> {
    return this.http.post<Employee>(this.baseUrl, employee).pipe(catchError(handleHttpError));
  }

  update(id: number, employee: Employee): Observable<Employee> {
    return this.http
      .put<Employee>(`${this.baseUrl}/${id}`, employee)
      .pipe(catchError(handleHttpError));
  }

  deactivate(id: number): Observable<Employee | void> {
    return this.http
      .patch<Employee | void>(`${this.baseUrl}/${id}/deactivate`, {})
      .pipe(catchError(handleHttpError));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(catchError(handleHttpError));
  }
}
