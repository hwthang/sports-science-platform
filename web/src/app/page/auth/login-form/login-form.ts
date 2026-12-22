import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SspButton } from '../../../common/ui/ssp-button/ssp-button';
import { SspInput } from '../../../common/ui/ssp-input/ssp-input';
import { AuthService } from '../../../service/auth.service';

@Component({
  imports: [RouterLink, SspInput, SspButton],
  selector: 'app-login-form',
  styleUrl: './login-form.css',
  templateUrl: './login-form.html',
})
export class LoginForm {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly username = signal('');
  protected readonly password = signal('');
  protected readonly error = signal('');
  protected readonly loading = signal(false);

  protected submit(event: Event): void {
    event.preventDefault();
    this.loading.set(true);
    this.error.set('');

    this.auth.login({ username: this.username(), password: this.password() }).subscribe({
      next: () => this.router.navigateByUrl(this.returnUrl()),
      error: (e: HttpErrorResponse) => {
        this.error.set(
          e.status === 401 ? 'Sai tên đăng nhập hoặc mật khẩu' : 'Không thể đăng nhập',
        );
        this.loading.set(false);
      },
    });
  }

  /** Chỉ nhận đường dẫn nội bộ, tránh open redirect (ví dụ ?returnUrl=//evil.com). */
  private returnUrl(): string {
    const url = this.route.snapshot.queryParamMap.get('returnUrl');
    return url && url.startsWith('/') && !url.startsWith('//') ? url : '/console';
  }
}
