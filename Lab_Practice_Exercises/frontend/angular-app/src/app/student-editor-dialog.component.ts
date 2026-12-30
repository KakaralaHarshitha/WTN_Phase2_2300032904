import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Student } from './student.model';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule],
  template: `
    <h2 mat-dialog-title>Edit student</h2>
    <form [formGroup]="form" (ngSubmit)="save()">
      <mat-dialog-content class="dialog-fields">
        <mat-form-field appearance="outline"><mat-label>Full name</mat-label><input matInput formControlName="name">
          <mat-error *ngIf="form.controls.name.hasError('required')">Name is required.</mat-error>
          <mat-error *ngIf="form.controls.name.hasError('minlength')">Use at least 2 characters.</mat-error>
        </mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Email</mat-label><input matInput type="email" formControlName="email">
          <mat-error>Enter a valid email address.</mat-error>
        </mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Department</mat-label><input matInput formControlName="department">
          <mat-error>Department is required.</mat-error>
        </mat-form-field>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Cancel</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Save changes</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class StudentEditorDialogComponent {
  readonly form;

  constructor(
    formBuilder: FormBuilder,
    @Inject(MAT_DIALOG_DATA) student: Student,
    private readonly dialogRef: MatDialogRef<StudentEditorDialogComponent>,
  ) {
    this.form = formBuilder.nonNullable.group({
      name: [student.name, [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      email: [student.email, [Validators.required, Validators.email]],
      department: [student.department, Validators.required],
    });
  }

  save(): void {
    if (this.form.valid) this.dialogRef.close(this.form.getRawValue());
  }
}
