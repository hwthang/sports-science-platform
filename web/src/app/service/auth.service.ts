import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { LoginRequestDto, LoginResponseDto, RegisterRequestDto } from '../dto/auth.dto';
import { Permission } from '../common/constant/permission';
import { UserDto } from '../dto/user.dto';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { API_URL } from '../common/config/api.config';
import { SESSION_KEY } from '../common/config/local-storage.config';

interface Session {
  token: string;
  expiresAt: number;
  user: UserDto;
}
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly AUTH = API_URL + '/auth';
  private readonly LOGIN = this.AUTH + '/login';
  private readonly REGISTER = this.AUTH + '/register';

  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly session = signal<Session | null>(null);
  private timer?: ReturnType<typeof setTimeout>;

  readonly user = computed(() => this.session()?.user ?? null);
  readonly token = computed(() => this.session()?.token ?? null);

  private readStored(): Session | null {
    const storage = localStorage.getItem(SESSION_KEY);

    if (storage == null) {
      console.log('Session storage not found');
      return null;
    }

    try {
      const value = JSON.parse(storage as string);
      const { token, expiresAt, user } = value;
      if (typeof token !== 'string' || typeof expiresAt !== 'number' || typeof user !== 'object') {
        console.log('Session storage has errors');
        return null;
      }

      if (expiresAt <= Date.now()) {
        console.log('Session storage has been expired');

        this.session.set(null);
        localStorage.clear();
        return null;
      }

      return value;
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  startSession(res: LoginResponseDto) {
    const expiresAt = Date.now() + res.expiresIn * 1000;

    const storage = { token: res.accessToken, expiresAt, user: res.user };

    this.session.set(storage);

    localStorage.setItem(SESSION_KEY, JSON.stringify(storage));

    this.scheduleExpiry(expiresAt);
  }

  scheduleExpiry(expiresAt: number) {
    clearTimeout(this.timer);
    const delay = expiresAt - Date.now();
    if (delay > 0) this.timer = setTimeout(() => this.logout(), delay);
  }

  clear() {
    clearTimeout(this.timer);
    this.session.set(null);
    localStorage.clear();
  }

  constructor() {
    const stored = this.readStored();
    if (stored) {
      this.session.set(stored);
      this.scheduleExpiry(stored.expiresAt);
    }
  }

  login(req: LoginRequestDto) {
    return this.http
      .post<LoginResponseDto>(this.LOGIN, req)
      .pipe(tap((res) => this.startSession(res)));
  }

  register(req: RegisterRequestDto) {
    return this.http.post<UserDto>(this.REGISTER, req);
  }

  logout() {
    this.clear();
    this.router.navigateByUrl('');
  }

  isAuthenticated(): boolean {
    const s = this.session();
    return s !== null && s.expiresAt > Date.now();
  }

  hasPermission(p: string): boolean {
    if (!this.isAuthenticated()) return false;
    const granted = this.user()?.permissions ?? [];
    return granted.some((g) => g == p || p.startsWith(g + '/'));
  }
}
