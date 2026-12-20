import { Component, input } from '@angular/core';

@Component({
  selector: 'app-ssp-button',
  styleUrl: './ssp-button.css',
  templateUrl: './ssp-button.html',
})
export class SspButton {
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly disabled = input(false);
}
