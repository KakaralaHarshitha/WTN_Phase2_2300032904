import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { NgForm, FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { StudentRecord } from './student.model';
import { StudentService } from './student.service';

@Component({
  selector: 'app-student-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule],
  template: `
    <section class="page-heading"><div><p class="eyebrow">TEMPLATE-DRIVEN FORM</p><h1>Register a student</h1>
      <p class="muted">This form uses [(ngModel)] and Angular validation.</p></div></section>
    <mat-card class="form-card">
      <form #studentForm="ngForm" (ngSubmit)="submit(studentForm)" novalidate>
        <mat-form-field appearance="outline"><mat-label>Full name</mat-label>
          <input matInput name="name" [(ngModel)]="student.name" required minlength="2" maxlength="100" #name="ngModel">
          <mat-error *ngIf="name.invalid && (name.dirty || name.touched)">Enter a name with at least 2 characters.</mat-error>
        </mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Email address</mat-label>
          <input matInput type="email" name="email" [(ngModel)]="student.email" required email #email="ngModel">
          <mat-error *ngIf="email.invalid && (email.dirty || email.touched)">Enter a valid email address.</mat-error>
        </mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Department</mat-label>
          <input matInput name="department" [(ngModel)]="student.department" required #department="ngModel">
          <mat-error *ngIf="department.invalid && (department.dirty || department.touched)">Department is required.</mat-error>
        </mat-form-field>
        <p *ngIf="errorMessage" class="error-text" role="alert">{{ errorMessage }}</p>
        <div class="form-actions">
          <a mat-button routerLink="/students">Cancel</a>
          <button mat-flat-button color="primary" type="submit" [disabled]="studentForm.invalid || saving">
            {{ saving ? 'Saving…' : 'Create student' }}
          </button>
        </div>
      </form>
    </mat-card>
  `,
})
export class StudentFormComponent {
  student = new StudentRecord();
  saving = false;
  errorMessage = '';

  constructor(private readonly service: StudentService, private readonly router: Router) {}

  submit(form: NgForm): void {
    if (form.invalid || this.saving) {
      form.control.markAllAsTouched();
      return;
    }
    this.saving = true;
    this.errorMessage = '';
    this.service.create(this.student).subscribe({
      next: created => void this.router.navigate(['/students', created.id]),
      error: error => {
        this.errorMessage = error.error?.message || 'The API did not accept this student. Please check the values and try again.';
        this.saving = false;
      },
    });
  }
}
