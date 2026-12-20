import { Component, ElementRef, effect, input, model, viewChild } from '@angular/core';

@Component({
  selector: 'app-ssp-modal',
  styleUrl: './ssp-modal.css',
  templateUrl: './ssp-modal.html',
})
export class SspModal {
  readonly title = input('');
  readonly open = model(false);

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    // Đồng bộ trạng thái `open` với phần tử <dialog> gốc.
    effect(() => {
      const el = this.dialog().nativeElement;
      if (this.open() && !el.open) {
        el.showModal();
      } else if (!this.open() && el.open) {
        el.close();
      }
    });
  }
}
