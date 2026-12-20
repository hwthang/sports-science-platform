import { Component, input, model } from '@angular/core';

let nextId = 0;

@Component({
  selector: 'app-ssp-input',
  styleUrl: './ssp-input.css',
  templateUrl: './ssp-input.html',
})
export class SspInput {
  readonly id = `ssp-input-${nextId++}`;
  readonly label = input('');
  readonly type = input<'text' | 'email' | 'password' | 'number'>('text');
  readonly placeholder = input('');
  readonly error = input('');
  readonly disabled = input(false);
  readonly value = model('');

  onInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }
}
