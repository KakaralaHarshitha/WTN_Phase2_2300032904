import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { Student } from './student.model';

@Component({
  selector: 'app-student-chip',
  standalone: true,
  imports: [CommonModule, MatButtonModule],
  template: `
    <button mat-button class="student-chip" type="button" (click)="studentSelected.emit(student)">
      {{ student.name | titlecase }}
    </button>
    <span class="sr-only">{{ summary }}</span>
  `,
})
export class StudentChipComponent implements OnChanges {
  @Input({ required: true }) student!: Student;
  @Output() studentSelected = new EventEmitter<Student>();
  summary = '';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['student'] && this.student) {
      this.summary = `${this.student.name} — ${this.student.department}`;
    }
  }
}
