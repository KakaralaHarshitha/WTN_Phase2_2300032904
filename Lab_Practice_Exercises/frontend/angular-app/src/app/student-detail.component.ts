import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Student } from './student.model';
import { StudentService } from './student.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatCardModule, MatProgressSpinnerModule],
  template: `
    <a mat-button routerLink="/students">← Back to dashboard</a>
    <section class="page-heading"><div><p class="eyebrow">STUDENT PROFILE</p><h1>Student details</h1></div></section>
    <div *ngIf="loading" class="state-panel"><mat-spinner diameter="36"></mat-spinner>Loading student…</div>
    <p *ngIf="errorMessage" class="error-panel" role="alert">{{ errorMessage }}</p>
    <mat-card class="detail-card" *ngIf="student">
      <div class="avatar">{{ student.name | slice:0:1 | uppercase }}</div>
      <div><h2>{{ student.name | titlecase }}</h2><p class="muted">Student ID #{{ student.id }}</p></div>
      <dl>
        <dt>Email</dt><dd>{{ student.email }}</dd>
        <dt>Department</dt><dd>{{ student.department | titlecase }}</dd>
        <dt>Courses</dt><dd>{{ student.courses?.length || 0 }} enrolled</dd>
      </dl>
    </mat-card>
  `,
})
export class StudentDetailComponent implements OnInit {
  student?: Student;
  loading = false;
  errorMessage = '';

  constructor(private readonly route: ActivatedRoute, private readonly service: StudentService) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(id) || id < 1) {
      this.errorMessage = 'A valid student ID is required.';
      return;
    }
    this.loading = true;
    this.service.get(id).subscribe({
      next: student => { this.student = student; this.loading = false; },
      error: error => {
        this.errorMessage = error.error?.message || 'Could not load this student from the API.';
        this.loading = false;
      },
    });
  }
}
