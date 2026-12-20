import { Component, inject } from '@angular/core';
import { SspButton } from '../../../common/ui/ssp-button/ssp-button';
import { AuthService } from '../../../service/auth.service';

@Component({
  imports: [SspButton],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {
  protected readonly auth = inject(AuthService);
}
