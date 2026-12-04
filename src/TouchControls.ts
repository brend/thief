type Direction = "up" | "left" | "down" | "right";

export class TouchControls {
  private readonly pointers = new Map<number, HTMLButtonElement | null>();
  private pendingSteal = false;

  constructor(controls: HTMLElement, pad: HTMLElement, steal: HTMLButtonElement) {
    const directions = pad.querySelectorAll<HTMLButtonElement>("[data-direction]");
    const directionAt = (target: EventTarget | null) => {
      const direction = target instanceof Element
        ? target.closest<HTMLButtonElement>("button[data-direction]")
        : null;
      return pad.contains(direction) ? direction : null;
    };
    const updateButtons = () => {
      const held = new Set(this.pointers.values());
      for (const button of directions) {
        button.classList.toggle("held", held.has(button));
      }
    };

    pad.addEventListener("pointerdown", (event) => {
      const button = directionAt(event.target);
      if (event.button !== 0 || !button) return;
      event.preventDefault();
      pad.setPointerCapture(event.pointerId);
      this.pointers.set(event.pointerId, button);
      updateButtons();
    });
    pad.addEventListener("pointermove", (event) => {
      if (!this.pointers.has(event.pointerId)) return;
      const button = directionAt(document.elementFromPoint(event.clientX, event.clientY));
      if (button === this.pointers.get(event.pointerId)) return;
      this.pointers.set(event.pointerId, button);
      updateButtons();
    });
    for (const name of ["pointerup", "pointercancel", "lostpointercapture"] as const) {
      pad.addEventListener(name, (event) => {
        if (this.pointers.delete(event.pointerId)) updateButtons();
      });
    }

    steal.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      this.pendingSteal = true;
    });
    steal.addEventListener("click", (event) => {
      if (event.detail === 0) this.pendingSteal = true;
    });
    controls.addEventListener("contextmenu", (event) => event.preventDefault());

    const reset = () => {
      this.pointers.clear();
      this.pendingSteal = false;
      updateButtons();
    };
    window.addEventListener("blur", reset);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) reset();
    });
  }

  isDown(direction: Direction): boolean {
    for (const button of this.pointers.values()) {
      if (button?.dataset.direction === direction) return true;
    }
    return false;
  }

  consumeStealPress(): boolean {
    const pressed = this.pendingSteal;
    this.pendingSteal = false;
    return pressed;
  }
}
