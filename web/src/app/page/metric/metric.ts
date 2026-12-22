import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { SspButton } from '../../common/ui/ssp-button/ssp-button';
import { SspLoading } from '../../common/ui/ssp-loading/ssp-loading';
import { SspModal } from '../../common/ui/ssp-modal/ssp-modal';
import { SspColumn, SspRow, SspTable } from '../../common/ui/ssp-table/ssp-table';
import { MetricDto, PageDto } from '../../dto/metric.dto';
import { MetricService } from '../../service/metric.service';
import { MetricForm } from './metric-form/metric-form';

const PAGE_SIZE = 10;

const DATA_TYPE_LABEL: Record<string, string> = {
  INTEGER: 'Số nguyên',
  DECIMAL: 'Số thập phân',
};
const DIRECTION_LABEL: Record<string, string> = {
  HIGHER: 'Càng cao càng tốt',
  LOWER: 'Càng thấp càng tốt',
  NEUTRAL: 'Không xác định',
};

@Component({
  imports: [SspButton, SspLoading, SspModal, SspTable, MetricForm],
  selector: 'app-metric',
  styleUrl: './metric.css',
  templateUrl: './metric.html',
})
export class Metric implements OnInit {
  private readonly metricService = inject(MetricService);

  protected readonly page = signal<PageDto<MetricDto> | null>(null);
  protected readonly pageIndex = signal(0);
  protected readonly loading = signal(true);
  protected readonly failed = signal(false);
  protected readonly createOpen = signal(false);

  protected readonly columns: SspColumn[] = [
    { key: 'code', label: 'Mã' },
    { key: 'name', label: 'Tên' },
    { key: 'unit', label: 'Đơn vị' },
    { key: 'dataType', label: 'Kiểu dữ liệu' },
    { key: 'betterDirection', label: 'Hướng tốt hơn' },
    { key: 'range', label: 'Khoảng hợp lệ' },
    { key: 'status', label: 'Trạng thái' },
  ];

  /** Đổi dữ liệu thô thành chuỗi hiển thị, vì SspTable in thẳng giá trị của từng ô. */
  protected readonly rows = computed<SspRow[]>(() =>
    (this.page()?.content ?? []).map((m) => ({
      code: m.code,
      name: m.name,
      unit: m.unit ?? '—',
      dataType: DATA_TYPE_LABEL[m.dataType] ?? m.dataType,
      betterDirection: m.betterDirection ? (DIRECTION_LABEL[m.betterDirection] ?? '—') : '—',
      range: this.formatRange(m),
      status: m.status === 'ACTIVE' ? 'Đang dùng' : 'Ngừng dùng',
    })),
  );

  protected readonly totalPages = computed(() => this.page()?.totalPages ?? 0);
  protected readonly hasPrevious = computed(() => this.page()?.first === false);
  protected readonly hasNext = computed(() => this.page()?.last === false);

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.failed.set(false);

    this.metricService.list(this.pageIndex(), PAGE_SIZE).subscribe({
      next: (p) => {
        this.page.set(p);
        this.loading.set(false);
      },
      error: () => {
        this.failed.set(true);
        this.loading.set(false);
      },
    });
  }

  protected goTo(index: number): void {
    this.pageIndex.set(index);
    this.load();
  }

  protected onCreated(): void {
    this.createOpen.set(false);
    this.goTo(0);
  }

  private formatRange(m: MetricDto): string {
    if (m.minValue === null && m.maxValue === null) return '—';
    return `${m.minValue ?? '…'} – ${m.maxValue ?? '…'}`;
  }
}
