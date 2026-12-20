import { inject, Injectable } from '@angular/core';
import { API_URL } from '../common/config/api.config';
import { HttpClient } from '@angular/common/http';
import { UserDto } from '../dto/user.dto';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly USER = API_URL + '/users';
  private readonly GET_ME_URL = this.USER + '/me';

  private readonly http = inject(HttpClient);
  
  getMe() {
    return this.http.get<UserDto>(this.GET_ME_URL);
  }
}
