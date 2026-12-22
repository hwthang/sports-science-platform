import { Component, computed, input } from '@angular/core';

// Ghi đủ tên class (không nối chuỗi) để Tailwind quét thấy và sinh CSS.
const SIZE_CLASS = {
  sm: 'size-4 border-2',
  md: 'size-6 border-2',
  lg: 'size-10 border-4',
} as const;

@Component({
  selector: 'app-ssp-loading',
  styleUrl: './ssp-loading.css',
  templateUrl: './ssp-loading.html',
})
export class SspLoading {
  readonly label = input('');
  readonly size = input<keyof typeof SIZE_CLASS>('md');

  protected readonly sizeClass = computed(() => SIZE_CLASS[this.size()]);
}
