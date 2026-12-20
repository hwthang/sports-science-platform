import { Component, input, model } from '@angular/core';

let nextId = 0;

@Component({
  selector: 'app-ssp-datepicker',
  styleUrl: './ssp-datepicker.css',
  templateUrl: './ssp-datepicker.html',
})
export class SspDatepicker {
  readonly id = `ssp-datepicker-${nextId++}`;
  readonly label = input('');
  readonly min = input('');
  readonly max = input('');
  readonly disabled = input(false);
  /** Định dạng yyyy-MM-dd, chuỗi rỗng nghĩa là chưa chọn. */
  readonly value = model('');

  onInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }
}
