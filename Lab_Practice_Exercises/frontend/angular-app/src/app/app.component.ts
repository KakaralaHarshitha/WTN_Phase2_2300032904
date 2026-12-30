import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterOutlet, MatButtonModule, MatIconModule, MatToolbarModule],
  template: `
    <mat-toolbar color="primary" class="app-toolbar">
      <a routerLink="/students" class="brand"><mat-icon>school</mat-icon> Student Studio</a>
      <span class="toolbar-spacer"></span>
      <a mat-button routerLink="/students">Dashboard</a>
      <a mat-raised-button color="accent" routerLink="/students/new">Add student</a>
    </mat-toolbar>
    <main class="page-shell"><router-outlet /></main>
  `,
})
export class AppComponent {}
