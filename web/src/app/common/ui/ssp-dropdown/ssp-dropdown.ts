import { Component, input, model } from '@angular/core';

export interface SspOption {
  value: string;
  label: string;
}

let nextId = 0;

@Component({
  selector: 'app-ssp-dropdown',
  styleUrl: './ssp-dropdown.css',
  templateUrl: './ssp-dropdown.html',
})
export class SspDropdown {
  readonly id = `ssp-dropdown-${nextId++}`;
  readonly label = input('');
  readonly options = input<SspOption[]>([]);
  readonly placeholder = input('');
  readonly disabled = input(false);
  readonly value = model('');

  onChange(event: Event): void {
    this.value.set((event.target as HTMLSelectElement).value);
  }
}
