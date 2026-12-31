import { Component, ElementRef, OnDestroy, afterNextRender, computed, signal, viewChild } from '@angular/core';
import { Effects, startEffects } from './effects';
import { SITE_CONFIG } from './site.config';

@Component({
  imports: [],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App implements OnDestroy {
  protected readonly config = SITE_CONFIG;

  private readonly sky = viewChild.required<ElementRef<HTMLCanvasElement>>('sky');
  private readonly root = viewChild.required<ElementRef<HTMLElement>>('root');
  private readonly blessingsSection = viewChild.required<ElementRef<HTMLElement>>('s2');
  private fx?: Effects;

  protected readonly message = signal('Your first blessing is waiting.');
  protected readonly awakened = signal<number[]>([]);
  protected readonly clockAngle = computed(() => -30 + this.awakened().length * 6);
  protected readonly lit = computed(() => this.awakened().length === this.config.blessings.length);
  protected readonly sealed = signal(true);
  protected readonly giftOpen = signal(false);

  constructor() {
    afterNextRender(() => {
      this.fx = startEffects(this.sky().nativeElement, this.root().nativeElement);
    });
  }

  ngOnDestroy() {
    this.fx?.destroy();
  }

  protected toast() {
    this.fx?.burst(0.5, 0.35);
    this.blessingsSection().nativeElement.scrollIntoView({ behavior: 'smooth' });
  }

  protected bless(i: number) {
    const text = this.config.blessings[i].text;
    this.message.set(text);
    if (this.awakened().includes(i)) return;
    this.awakened.update((a) => [...a, i]);
    if (this.lit()) {
      this.message.set('Midnight! ' + text);
      this.fx?.show();
    }
  }

  protected breakSeal() {
    this.sealed.set(false);
  }

  protected openGift() {
    this.giftOpen.set(true);
    this.fx?.show(4);
  }

  protected fire() {
    this.fx?.show(10);
  }
}
