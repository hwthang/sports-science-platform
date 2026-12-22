export type MetricDataType = 'INTEGER' | 'DECIMAL';
export type MetricBetterDirection = 'HIGHER' | 'LOWER' | 'NEUTRAL';
export type MetricStatus = 'ACTIVE' | 'INACTIVE';

export interface MetricDto {
  uuid: string;
  code: string;
  name: string;
  description: string | null;
  unit: string | null;
  dataType: MetricDataType;
  betterDirection: MetricBetterDirection | null;
  minValue: number | null;
  maxValue: number | null;
  status: MetricStatus;
}

export interface CreateMetricRequestDto {
  code: string;
  name: string;
  description?: string;
  unit?: string;
  dataType: MetricDataType;
  betterDirection?: MetricBetterDirection;
  minValue?: number;
  maxValue?: number;
  status?: MetricStatus;
}

// Hình dạng JSON thật của Page<T> backend trả về (dạng phẳng, chưa bật VIA_DTO).
// Chỉ khai báo các trường đang dùng; backend còn trả thêm pageable, sort, empty...
export interface PageDto<T> {
  content: T[];
  number: number;
  size: number;
  numberOfElements: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}
