import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { SspButton } from '../../../common/ui/ssp-button/ssp-button';
import { SspInput } from '../../../common/ui/ssp-input/ssp-input';
import { AuthService } from '../../../service/auth.service';

@Component({
  imports: [RouterLink, SspInput, SspButton],
  selector: 'app-register-form',
  styleUrl: './register-form.css',
  templateUrl: './register-form.html',
})
export class RegisterForm {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly username = signal('');
  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly error = signal('');
  protected readonly loading = signal(false);

  protected submit(event: Event): void {
    event.preventDefault();
    this.loading.set(true);
    this.error.set('');

    this.auth
      .register({ username: this.username(), email: this.email(), password: this.password() })
      .subscribe({
        next: () => this.router.navigateByUrl('/auth/login'),
        error: (e: HttpErrorResponse) => {
          this.error.set(
            e.status === 409
              ? 'Tên đăng nhập hoặc email đã tồn tại'
              : 'Không thể đăng ký, kiểm tra lại thông tin',
          );
          this.loading.set(false);
        },
      });
  }
}
