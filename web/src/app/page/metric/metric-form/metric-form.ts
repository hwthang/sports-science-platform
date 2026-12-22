import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, output, signal } from '@angular/core';
import { SspButton } from '../../../common/ui/ssp-button/ssp-button';
import { SspDropdown, SspOption } from '../../../common/ui/ssp-dropdown/ssp-dropdown';
import { SspInput } from '../../../common/ui/ssp-input/ssp-input';
import {
  CreateMetricRequestDto,
  MetricBetterDirection,
  MetricDataType,
} from '../../../dto/metric.dto';
import { MetricService } from '../../../service/metric.service';

// Khớp cột numeric(19, 6): tối đa 13 chữ số nguyên và 6 chữ số thập phân.
const DECIMAL_PATTERN = /^-?\d{1,13}(\.\d{1,6})?$/;

@Component({
  imports: [SspInput, SspDropdown, SspButton],
  selector: 'app-metric-form',
  styleUrl: './metric-form.css',
  templateUrl: './metric-form.html',
})
export class MetricForm {
  private readonly metricService = inject(MetricService);

  /** Phát ra sau khi tạo thành công để trang cha đóng modal và tải lại danh sách. */
  readonly saved = output<void>();

  protected readonly code = signal('');
  protected readonly name = signal('');
  protected readonly unit = signal('');
  protected readonly description = signal('');
  protected readonly dataType = signal('DECIMAL');
  protected readonly betterDirection = signal('NEUTRAL');
  protected readonly minValue = signal('');
  protected readonly maxValue = signal('');

  protected readonly error = signal('');
  protected readonly loading = signal(false);

  protected readonly dataTypes: SspOption[] = [
    { value: 'DECIMAL', label: 'Số thập phân' },
    { value: 'INTEGER', label: 'Số nguyên' },
  ];
  protected readonly directions: SspOption[] = [
    { value: 'NEUTRAL', label: 'Không xác định' },
    { value: 'HIGHER', label: 'Càng cao càng tốt' },
    { value: 'LOWER', label: 'Càng thấp càng tốt' },
  ];

  protected submit(event: Event): void {
    event.preventDefault();

    const request = this.buildRequest();
    if (!request) return;

    this.loading.set(true);
    this.error.set('');

    this.metricService.create(request).subscribe({
      next: () => {
        this.loading.set(false);
        this.saved.emit();
      },
      error: (e: HttpErrorResponse) => {
        this.error.set(
          e.status === 409
            ? 'Mã chỉ số đã tồn tại'
            : e.status === 400
              ? 'Dữ liệu không hợp lệ'
              : 'Không thể tạo chỉ số',
        );
        this.loading.set(false);
      },
    });
  }

  /** Kiểm tra dữ liệu nhập; trả null và hiện lỗi nếu chưa hợp lệ. */
  private buildRequest(): CreateMetricRequestDto | null {
    const code = this.code().trim().toUpperCase();
    const name = this.name().trim();
    const unit = this.unit().trim();

    if (!code || !name || !unit) {
      this.error.set('Mã, tên và đơn vị là bắt buộc');
      return null;
    }

    const min = this.parseDecimal(this.minValue());
    const max = this.parseDecimal(this.maxValue());
    if (min === false || max === false) {
      this.error.set('Giá trị tối thiểu/tối đa phải là số (tối đa 13 chữ số nguyên, 6 thập phân)');
      return null;
    }
    if (min !== null && max !== null && min > max) {
      this.error.set('Giá trị tối thiểu không được lớn hơn tối đa');
      return null;
    }

    const description = this.description().trim();
    return {
      code,
      name,
      unit,
      description: description || undefined,
      dataType: this.dataType() as MetricDataType,
      betterDirection: this.betterDirection() as MetricBetterDirection,
      minValue: min ?? undefined,
      maxValue: max ?? undefined,
    };
  }

  /** Chuỗi rỗng -> null (không giới hạn); sai định dạng -> false. */
  private parseDecimal(text: string): number | null | false {
    const value = text.trim();
    if (value === '') return null;
    return DECIMAL_PATTERN.test(value) ? Number(value) : false;
  }
}
