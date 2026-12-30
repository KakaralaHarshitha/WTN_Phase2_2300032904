import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { Student, StudentPage } from './student.model';

@Injectable({ providedIn: 'root' })
export class StudentService {
  private readonly studentsUrl = `${environment.apiBaseUrl}/students`;

  constructor(private readonly http: HttpClient) {}

  list(page = 0, size = 10, sort = 'name,asc'): Observable<StudentPage> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sort', sort);
    return this.http.get<StudentPage>(this.studentsUrl, { params });
  }

  get(id: number): Observable<Student> {
    return this.http.get<Student>(`${this.studentsUrl}/${id}`);
  }

  create(student: Student): Observable<Student> {
    return this.http.post<Student>(this.studentsUrl, student);
  }

  update(id: number, student: Student): Observable<Student> {
    return this.http.put<Student>(`${this.studentsUrl}/${id}`, student);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.studentsUrl}/${id}`);
  }
}
