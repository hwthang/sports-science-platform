import { Component, inject, signal } from '@angular/core';
import { SspButton } from '../../../common/ui/ssp-button/ssp-button';
import { SspModal } from '../../../common/ui/ssp-modal/ssp-modal';
import { AuthService } from '../../../service/auth.service';
import { ProfileForm } from './profile-form/profile-form';

@Component({
  imports: [SspButton, SspModal, ProfileForm],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {
  protected readonly auth = inject(AuthService);
  protected readonly profileOpen = signal(false);
}
