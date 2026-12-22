import { Component, computed, signal } from '@angular/core';
import { SspButton } from '../../common/ui/ssp-button/ssp-button';
import { SspDatepicker } from '../../common/ui/ssp-datepicker/ssp-datepicker';
import { SspDropdown, SspOption } from '../../common/ui/ssp-dropdown/ssp-dropdown';
import { SspInput } from '../../common/ui/ssp-input/ssp-input';
import { SspLoading } from '../../common/ui/ssp-loading/ssp-loading';
import { SspModal } from '../../common/ui/ssp-modal/ssp-modal';
import { SspColumn, SspRow, SspTable } from '../../common/ui/ssp-table/ssp-table';

@Component({
  imports: [SspButton, SspInput, SspDropdown, SspDatepicker, SspModal, SspTable, SspLoading],
  selector: 'app-demo-ui',
  styleUrl: './demo-ui.css',
  templateUrl: './demo-ui.html',
})
export class DemoUi {
  // ----- trạng thái cho các demo -----
  protected readonly clicks = signal(0);
  protected readonly name = signal('');
  protected readonly nameError = computed(() =>
    this.name().length > 0 && this.name().length < 3 ? 'Tối thiểu 3 ký tự' : '',
  );
  protected readonly height = signal('');
  protected readonly role = signal('');
  protected readonly birthday = signal('');
  protected readonly modalOpen = signal(false);

  protected readonly roles: SspOption[] = [
    { value: 'athlete', label: 'Vận động viên' },
    { value: 'coach', label: 'Huấn luyện viên' },
  ];
  protected readonly columns: SspColumn[] = [
    { key: 'username', label: 'Tên đăng nhập' },
    { key: 'email', label: 'Email' },
  ];
  protected readonly rows: SspRow[] = [
    { username: 'admin', email: 'admin@example.com' },
    { username: 'coach01', email: 'coach01@example.com' },
  ];

  // ----- đoạn mã hướng dẫn (để dạng chuỗi, tránh Angular phân tích `@` và `{{`) -----
  protected readonly buttonUsage = `import { SspButton } from '.../ssp-button/ssp-button';

<app-ssp-button (click)="save()">Lưu</app-ssp-button>
<app-ssp-button type="submit" [disabled]="loading()">Gửi</app-ssp-button>

// type mặc định là 'button', nên nút trong <form> không tự submit.`;

  protected readonly inputUsage = `<app-ssp-input
  label="Tên hiển thị"
  type="text"            // text | email | password | number
  placeholder="Nhập tên"
  suffix="cm"            // chữ cố định bên phải trong khung (đơn vị)
  [error]="nameError()"  // chuỗi rỗng = không lỗi
  [(value)]="name"       // name = signal('')
/>`;

  protected readonly dropdownUsage = `roles: SspOption[] = [{ value: 'athlete', label: 'Vận động viên' }];
role = signal('');

<app-ssp-dropdown
  label="Vai trò"
  placeholder="Chọn vai trò"
  [options]="roles"
  [(value)]="role"
/>`;

  protected readonly datepickerUsage = `birthday = signal('');   // định dạng yyyy-MM-dd

<app-ssp-datepicker
  label="Ngày sinh"
  max="2026-12-31"
  [(value)]="birthday"
/>`;

  protected readonly modalUsage = `open = signal(false);

<app-ssp-button (click)="open.set(true)">Mở</app-ssp-button>
<app-ssp-modal title="Xác nhận" [(open)]="open">
  Nội dung bất kỳ đặt ở đây.
</app-ssp-modal>

// Phím Esc và nút ✕ đều đưa open về false.`;

  protected readonly tableUsage = `columns: SspColumn[] = [{ key: 'username', label: 'Tên đăng nhập' }];
rows: SspRow[] = [{ username: 'admin' }];

<app-ssp-table [columns]="columns" [rows]="rows" emptyText="Chưa có dữ liệu" />

// key của cột phải trùng tên trường trong từng dòng.`;

  protected readonly loadingUsage = `<app-ssp-loading />
<app-ssp-loading size="lg" label="Đang tải dữ liệu..." />

// size: 'sm' | 'md' (mặc định) | 'lg'
// Không có label thì chỉ hiện vòng quay, trình đọc màn hình vẫn đọc "Đang tải".`;
}
