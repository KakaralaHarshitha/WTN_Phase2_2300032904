import { Directive, ElementRef, Input, OnChanges, Renderer2 } from '@angular/core';

@Directive({ selector: '[appDepartmentHighlight]', standalone: true })
export class DepartmentHighlightDirective implements OnChanges {
  @Input() appDepartmentHighlight = '';

  constructor(private readonly element: ElementRef<HTMLElement>, private readonly renderer: Renderer2) {}

  ngOnChanges(): void {
    const palette: Record<string, string> = {
      cse: '#e8f1ff',
      it: '#e9f8ef',
      ece: '#fff3df',
    };
    const color = palette[this.appDepartmentHighlight.trim().toLowerCase()] ?? '#f0efff';
    this.renderer.setStyle(this.element.nativeElement, 'background-color', color);
    this.renderer.setStyle(this.element.nativeElement, 'border-radius', '999px');
  }
}
