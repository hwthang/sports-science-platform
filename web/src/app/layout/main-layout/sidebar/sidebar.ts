import { Component } from '@angular/core';
import { MenuItem } from './menu-item/menu-item';

@Component({
  imports: [MenuItem],
  selector: 'app-sidebar',
  styleUrl: './sidebar.css',
  templateUrl: './sidebar.html',
})
export class Sidebar {
  protected readonly items = [
    { label: 'Dashboard', link: '/console' },
    { label: 'Người dùng', link: '/console/users' },
    { label: 'Cài đặt', link: '/console/settings' },
    { label: 'Chỉ số', link: '/console/metrics' },
  ];
}
