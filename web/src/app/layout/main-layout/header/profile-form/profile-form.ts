import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { UserService } from '../../../../service/user.service';
import { UserDto } from '../../../../dto/user.dto';

@Component({
  imports: [DatePipe],
  selector: 'app-profile-form',
  styleUrl: './profile-form.css',
  templateUrl: './profile-form.html',
})
export class ProfileForm implements OnInit {
  private readonly userService = inject(UserService);

  protected readonly user = signal<UserDto | null>(null);
  protected readonly loading = signal(true);
  protected readonly failed = signal(false);

  ngOnInit() {
    this.userService.getMe().subscribe({
      next: (u) => {
        this.user.set(u);
        this.loading.set(false);
      },
      error: () => {
        this.failed.set(true);
        this.loading.set(false);
      },
    });
  }
}
