import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ScrollCue {
  private visibleSignal = signal(false);
  private topSignal = signal<number | null>(null);
  private leftSignal = signal<number | null>(null);
  private clickHandler: (() => void) | null = null;

  visible = this.visibleSignal.asReadonly();
  top = this.topSignal.asReadonly();
  left = this.leftSignal.asReadonly();

  register(onClick: () => void): void {
    this.clickHandler = onClick;
    this.visibleSignal.set(true);
  }

  unregister(): void {
    this.clickHandler = null;
    this.visibleSignal.set(false);
    this.topSignal.set(null);
    this.leftSignal.set(null);
  }

  setPosition(top: number, left: number): void {
    this.topSignal.set(top);
    this.leftSignal.set(left);
  }

  trigger(): void {
    this.clickHandler?.();
  }
}
