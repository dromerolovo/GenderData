import { Directive, ElementRef, Input, OnDestroy, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

const OFFSET_X = 14;
const OFFSET_Y = 18;

// Small label that follows the pointer while it is over the host element
// (e.g. an illustration credit). Styled by .cursor-tooltip in styles.scss.
@Directive({
  selector: '[appCursorTooltip]',
  host: {
    '(pointerenter)': 'show($event)',
    '(pointermove)': 'move($event)',
    '(pointerleave)': 'hide()',
  },
})
export class CursorTooltip implements OnDestroy {
  @Input({ required: true }) appCursorTooltip = '';

  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private platformId = inject(PLATFORM_ID);
  private tooltip?: HTMLElement;

  show(event: PointerEvent): void {
    if (!isPlatformBrowser(this.platformId) || event.pointerType === 'touch' || !this.appCursorTooltip) return;

    this.tooltip ??= this.create();
    this.tooltip.textContent = this.appCursorTooltip;
    this.move(event);
    this.tooltip.classList.add('cursor-tooltip--visible');
  }

  move(event: PointerEvent): void {
    if (!this.tooltip) return;
    this.tooltip.style.transform = `translate(${event.clientX + OFFSET_X}px, ${event.clientY + OFFSET_Y}px)`;
  }

  hide(): void {
    this.tooltip?.classList.remove('cursor-tooltip--visible');
  }

  ngOnDestroy(): void {
    this.tooltip?.remove();
  }

  private create(): HTMLElement {
    const el = document.createElement('div');
    el.className = 'cursor-tooltip';
    el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);
    return el;
  }
}
