import { CommonModule, DatePipe, UpperCasePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { Student, StudentPage } from './student.model';
import { StudentService } from './student.service';
import { DepartmentHighlightDirective } from './department-highlight.directive';
import { StudentChipComponent } from './student-chip.component';
import { StudentEditorDialogComponent } from './student-editor-dialog.component';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [
    CommonModule, FormsModule, DatePipe, UpperCasePipe, MatButtonModule, MatCardModule, MatDialogModule,
    MatFormFieldModule, MatIconModule, MatInputModule, MatPaginatorModule,
    MatProgressSpinnerModule, MatSortModule, MatTableModule,
    DepartmentHighlightDirective, StudentChipComponent,
  ],
  template: `
    <section class="page-heading">
      <div>
        <p class="eyebrow">STUDENT DIRECTORY</p>
        <h1>Welcome to your dashboard</h1>
        <p class="muted">Manage students and explore Angular concepts in a real app.</p>
      </div>
      <div class="heading-date">{{ today | date:'fullDate' }}</div>
    </section>

    <section class="summary-grid">
      <mat-card class="summary-card">
        <mat-icon>groups</mat-icon>
        <div><span class="summary-label">Students in directory</span><strong>{{ totalStudents }}</strong></div>
      </mat-card>
      <mat-card class="summary-card">
        <mat-icon>sync</mat-icon>
        <div><span class="summary-label">Data source</span><strong>Live API</strong></div>
      </mat-card>
    </section>

    <mat-card class="table-card">
      <div class="table-heading">
        <div><h2>All students</h2><p class="muted">Use the sortable columns and paginator to browse.</p></div>
        <mat-form-field appearance="outline" class="search-field">
          <mat-label>Filter this page</mat-label>
          <input matInput [(ngModel)]="query" placeholder="Name, email or department">
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>
      </div>

      <div *ngIf="loading" class="state-panel" aria-live="polite">
        <mat-spinner diameter="36"></mat-spinner><span>Loading students from the API…</span>
      </div>
      <div *ngIf="errorMessage" class="error-panel" role="alert">
        <mat-icon>error_outline</mat-icon><span>{{ errorMessage }}</span>
        <button mat-button color="primary" type="button" (click)="loadStudents()">Retry</button>
      </div>
      <div *ngIf="!loading && !errorMessage && visibleStudents.length === 0" class="state-panel">
        {{ query ? 'No students on this page match your filter.' : 'No students were returned by the API. Add the first student to get started.' }}
      </div>

      <div class="table-scroll" *ngIf="!loading && students.length">
        <table mat-table [dataSource]="visibleStudents" matSort (matSortChange)="sortStudents($event)">
          <ng-container matColumnDef="id">
            <th mat-header-cell *matHeaderCellDef mat-sort-header="id">ID</th>
            <td mat-cell *matCellDef="let student">#{{ student.id | number:'3.0-0' }}</td>
          </ng-container>
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef mat-sort-header="name">Student</th>
            <td mat-cell *matCellDef="let student">
              <app-student-chip [student]="student" (studentSelected)="openStudent($event)"></app-student-chip>
            </td>
          </ng-container>
          <ng-container matColumnDef="email">
            <th mat-header-cell *matHeaderCellDef mat-sort-header="email">Email</th>
            <td mat-cell *matCellDef="let student">{{ student.email }}</td>
          </ng-container>
          <ng-container matColumnDef="department">
            <th mat-header-cell *matHeaderCellDef mat-sort-header="department">Department</th>
            <td mat-cell *matCellDef="let student">
              <span class="department-pill" [appDepartmentHighlight]="student.department">{{ student.department | uppercase }}</span>
            </td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let student" class="action-cell">
              <button mat-icon-button aria-label="View student" (click)="openStudent(student)"><mat-icon>open_in_new</mat-icon></button>
              <button mat-icon-button aria-label="Edit student" (click)="editStudent(student)"><mat-icon>edit</mat-icon></button>
              <button mat-icon-button aria-label="Delete student" color="warn" (click)="deleteStudent(student)"><mat-icon>delete_outline</mat-icon></button>
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns"></tr>
        </table>
      </div>
      <mat-paginator [length]="totalStudents" [pageIndex]="pageIndex" [pageSize]="pageSize"
        [pageSizeOptions]="[5, 10, 20]" (page)="changePage($event)" aria-label="Student list pages"></mat-paginator>
    </mat-card>
  `,
})
export class StudentDashboardComponent implements OnInit {
  readonly columns = ['id', 'name', 'email', 'department', 'actions'];
  readonly today = new Date();
  students: Student[] = [];
  totalStudents = 0;
  pageIndex = 0;
  pageSize = 10;
  sort = 'name,asc';
  query = '';
  loading = false;
  errorMessage = '';

  constructor(
    private readonly service: StudentService,
    private readonly dialog: MatDialog,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.loadStudents();
  }

  get visibleStudents(): Student[] {
    const term = this.query.trim().toLowerCase();
    return term ? this.students.filter(student =>
      `${student.name} ${student.email} ${student.department}`.toLowerCase().includes(term)) : this.students;
  }

  loadStudents(): void {
    this.loading = true;
    this.errorMessage = '';
    this.service.list(this.pageIndex, this.pageSize, this.sort).subscribe({
      next: (page: StudentPage) => {
        this.students = page.content ?? [];
        this.totalStudents = page.totalElements ?? this.students.length;
        this.loading = false;
      },
      error: error => {
        this.errorMessage = this.describeError(error, 'Could not load students. Check that the backend is running.');
        this.loading = false;
      },
    });
  }

  sortStudents(sort: Sort): void {
    if (!sort.direction) return;
    this.sort = `${sort.active},${sort.direction}`;
    this.pageIndex = 0;
    this.loadStudents();
  }

  changePage(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadStudents();
  }

  openStudent(student: Student): void {
    if (student.id !== undefined) void this.router.navigate(['/students', student.id]);
  }

  editStudent(student: Student): void {
    const dialog = this.dialog.open(StudentEditorDialogComponent, { width: 'min(520px, 94vw)', data: student });
    dialog.afterClosed().subscribe((updated?: Student) => {
      if (!updated || student.id === undefined) return;
      this.loading = true;
      this.service.update(student.id, updated).subscribe({
        next: () => this.loadStudents(),
        error: error => {
          this.errorMessage = this.describeError(error, 'The student could not be updated.');
          this.loading = false;
        },
      });
    });
  }

  deleteStudent(student: Student): void {
    if (student.id === undefined || !window.confirm(`Delete ${student.name}? This cannot be undone.`)) return;
    this.loading = true;
    this.service.delete(student.id).subscribe({
      next: () => this.loadStudents(),
      error: error => {
        this.errorMessage = this.describeError(error, 'The student could not be deleted.');
        this.loading = false;
      },
    });
  }

  private describeError(error: { error?: { message?: string }; message?: string }, fallback: string): string {
    return error.error?.message || error.message || fallback;
  }
}
