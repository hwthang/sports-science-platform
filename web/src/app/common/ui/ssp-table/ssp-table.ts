import { Component, input } from '@angular/core';

export interface SspColumn {
  key: string;
  label: string;
}

export type SspRow = Record<string, unknown>;

@Component({
  selector: 'app-ssp-table',
  styleUrl: './ssp-table.css',
  templateUrl: './ssp-table.html',
})
export class SspTable {
  readonly columns = input<SspColumn[]>([]);
  readonly rows = input<SspRow[]>([]);
  readonly emptyText = input('Không có dữ liệu');
}
