import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LoginApi } from '../../../services/login-api';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  constructor(public loginApi: LoginApi, private router: Router) {}

  logout() {
    this.loginApi.logout().subscribe({
      next: () => {
        this.loginApi.clearSession();
        this.router.navigate(['/']);
      },
      error: () => {
        this.loginApi.clearSession();
        this.router.navigate(['/']);
      }
    });
  }
}
