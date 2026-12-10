import {
  AfterViewInit,
  Directive,
  DoCheck,
  ElementRef,
  HostListener,
  inject,
} from '@angular/core';

/**
 * Ajuste la hauteur d'un textarea à son contenu : à l'initialisation,
 * à chaque saisie et quand la largeur disponible change.
 */
@Directive({
  selector: 'textarea[appAutoResize]',
  standalone: true,
})
export class AutoResizeDirective implements AfterViewInit, DoCheck {
  private readonly textarea = inject<ElementRef<HTMLTextAreaElement>>(ElementRef).nativeElement;
  private lastValue: string | null = null;

  ngAfterViewInit(): void {
    this.resize();
  }

  /** Rattrape les valeurs écrites par ngModel en dehors d'une saisie. */
  ngDoCheck(): void {
    if (this.textarea.value !== this.lastValue) {
      this.resize();
    }
  }

  @HostListener('input')
  onInput(): void {
    this.resize();
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    this.resize();
  }

  private resize(): void {
    const el = this.textarea;
    this.lastValue = el.value;
    el.style.height = 'auto';
    const borders = el.offsetHeight - el.clientHeight;
    el.style.height = `${el.scrollHeight + borders}px`;
  }
}
