import { Directive, ElementRef, HostListener, Input, OnInit, OnDestroy, Renderer2 } from '@angular/core';

@Directive({
  selector: '[sentinelAntiCapture]'
})
export class AntiScreenCaptureDirective implements OnInit, OnDestroy {

  @Input() watermarkUser: string = 'AUTHENTICATED_CLIENT';
  @Input() watermarkIp: string = '127.0.0.1';

  private watermarkCanvas: HTMLCanvasElement | null = null;
  private blurOverlay: HTMLElement | null = null;
  private styleTag: HTMLStyleElement | null = null;

  constructor(private el: ElementRef, private renderer: Renderer2) {}

  ngOnInit(): void {
    this.injectPrintProtectionCss();
    this.createBlurShield();
    this.createForensicWatermark();
    this.preventSelection();
  }

  ngOnDestroy(): void {
    if (this.watermarkCanvas && this.watermarkCanvas.parentNode) {
      this.watermarkCanvas.parentNode.removeChild(this.watermarkCanvas);
    }
    if (this.blurOverlay && this.blurOverlay.parentNode) {
      this.blurOverlay.parentNode.removeChild(this.blurOverlay);
    }
    if (this.styleTag && this.styleTag.parentNode) {
      this.styleTag.parentNode.removeChild(this.styleTag);
    }
  }

  // 1. Defend against Snipping Tool / OS Capture stealing window focus
  @HostListener('window:blur')
  onWindowBlur(): void {
    if (this.blurOverlay) {
      this.renderer.setStyle(this.blurOverlay, 'display', 'flex');
    }
  }

  @HostListener('window:focus')
  onWindowFocus(): void {
    if (this.blurOverlay) {
      this.renderer.setStyle(this.blurOverlay, 'display', 'none');
    }
  }

  // 2. Defend against Context Menu (Right Click)
  @HostListener('contextmenu', ['$event'])
  onContextMenu(event: MouseEvent): void {
    event.preventDefault();
  }

  // 3. Defend against Screenshot & DevTools Keyboard Shortcuts
  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    // PrintScreen
    if (event.key === 'PrintScreen') {
      event.preventDefault();
      this.flashBlurWarning();
    }
    // Ctrl + P (Print), Ctrl + S (Save page), Ctrl + U (View source)
    if (event.ctrlKey && ['p', 'P', 's', 'S', 'u', 'U'].includes(event.key)) {
      event.preventDefault();
    }
    // F12 or Ctrl + Shift + I (DevTools)
    if (event.key === 'F12' || (event.ctrlKey && event.shiftKey && ['i', 'I', 'j', 'J', 'c', 'C'].includes(event.key))) {
      event.preventDefault();
    }
  }

  private injectPrintProtectionCss(): void {
    this.styleTag = document.createElement('style');
    this.styleTag.innerHTML = `
      @media print {
        body, html, * {
          display: none !important;
          visibility: hidden !important;
        }
      }
    `;
    document.head.appendChild(this.styleTag);
  }

  private createBlurShield(): void {
    this.blurOverlay = document.createElement('div');
    this.blurOverlay.id = 'sentinel-privacy-shield';
    this.blurOverlay.innerHTML = `
      <div style="text-align: center; color: #fff; font-family: sans-serif;">
        <h2 style="font-size: 24px; margin-bottom: 8px;">🛡️ Privacy Protection Active</h2>
        <p style="color: #94a3b8;">Screen capture or window focus loss detected. Viewport content shielded.</p>
      </div>
    `;
    Object.assign(this.blurOverlay.style, {
      position: 'fixed',
      top: '0',
      left: '0',
      width: '100vw',
      height: '100vh',
      backgroundColor: 'rgba(15, 23, 42, 0.96)',
      backdropFilter: 'blur(35px)',
      webkitBackdropFilter: 'blur(35px)',
      zIndex: '999999',
      display: 'none',
      alignItems: 'center',
      justifyContent: 'center',
      pointerEvents: 'none'
    });
    document.body.appendChild(this.blurOverlay);
  }

  private createForensicWatermark(): void {
    this.watermarkCanvas = document.createElement('canvas');
    this.watermarkCanvas.id = 'sentinel-forensic-watermark';
    this.watermarkCanvas.width = 400;
    this.watermarkCanvas.height = 200;

    const ctx = this.watermarkCanvas.getContext('2d');
    if (ctx) {
      ctx.rotate((-20 * Math.PI) / 180);
      ctx.font = '14px monospace';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.fillText(`ID: ${this.watermarkUser}`, 10, 80);
      ctx.fillText(`IP: ${this.watermarkIp} | CONFIDENTIAL`, 10, 105);
    }

    const patternUrl = this.watermarkCanvas.toDataURL();

    const overlay = document.createElement('div');
    Object.assign(overlay.style, {
      position: 'fixed',
      top: '0',
      left: '0',
      width: '100vw',
      height: '100vh',
      backgroundImage: `url(${patternUrl})`,
      backgroundRepeat: 'repeat',
      pointerEvents: 'none',
      zIndex: '99999'
    });
    document.body.appendChild(overlay);
  }

  private preventSelection(): void {
    this.renderer.setStyle(this.el.nativeElement, 'user-select', 'none');
    this.renderer.setStyle(this.el.nativeElement, '-webkit-user-select', 'none');
  }

  private flashBlurWarning(): void {
    if (this.blurOverlay) {
      this.renderer.setStyle(this.blurOverlay, 'display', 'flex');
      setTimeout(() => {
        this.renderer.setStyle(this.blurOverlay, 'display', 'none');
      }, 1500);
    }
  }
}
