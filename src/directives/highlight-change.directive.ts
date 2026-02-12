import { Directive, ElementRef, Input, effect, signal } from '@angular/core';

@Directive({
  selector: '[appHighlightChange]',
  standalone: true
})
export class HighlightChangeDirective {
  private currentValue = signal<number | undefined>(undefined);
  private previousValue = signal<number | undefined>(undefined);

  @Input() set appHighlightChange(value: number | undefined) {
    if (value !== undefined) {
      this.previousValue.set(this.currentValue());
      this.currentValue.set(value);
    }
  }

  constructor(private el: ElementRef) {
    effect(() => {
      const current = this.currentValue();
      const previous = this.previousValue();

      if (current !== undefined && previous !== undefined && current !== previous) {
        this.triggerAnimation(current > previous);
      }
    });
  }

  private triggerAnimation(isIncrease: boolean): void {
    const element = this.el.nativeElement as HTMLElement;

    element.classList.remove('price-flash-up', 'price-flash-down');

    void element.offsetWidth;

    if (isIncrease) {
      element.classList.add('price-flash-up');
    } else {
      element.classList.add('price-flash-down');
    }

    setTimeout(() => {
      element.classList.remove('price-flash-up', 'price-flash-down');
    }, 500);
  }
}
