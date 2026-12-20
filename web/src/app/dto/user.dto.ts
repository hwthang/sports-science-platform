import { Permission } from '../common/constant/permission';

export interface UserDto {
  uuid: string;
  username: string;
  email: string;
  permissions: Permission[];
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}
