import { ApplicationRef } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

function instalarAjusteDeModales(appRef: ApplicationRef): void {
  let pendiente = false;
  let tickPendiente = false;

  const ajustar = (panel: HTMLElement): void => {
    if (!panel.isConnected || panel.getClientRects().length === 0) return;

    const contenido = panel.querySelector<HTMLElement>(':scope > .modal-contenido')
      ?? panel.querySelector<HTMLElement>('.modal-content > .modal-body');
    if (!contenido) return;

    panel.style.zoom = '1';
    panel.style.removeProperty('width');
    panel.style.removeProperty('max-width');
    contenido.style.zoom = '1';
    contenido.style.width = '100%';

    const altoPanel = panel.scrollHeight;
    const anchoPanel = panel.offsetWidth;
    if (altoPanel <= 0 || anchoPanel <= 0) return;

    const altoDisponible = Math.max(80, window.innerHeight - 32);
    const anchoDisponible = Math.max(80, window.innerWidth - 32);
    const escala = Math.min(1, altoDisponible / altoPanel, anchoDisponible / anchoPanel);

    panel.style.zoom = String(escala);
    panel.style.setProperty('width', `${anchoPanel / escala}px`, 'important');
    panel.style.setProperty('max-width', 'none', 'important');
  };

  const revisar = (): void => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => {
      pendiente = false;
      document.querySelectorAll<HTMLElement>(
        '.fondo > .ventana, .fondo > section.ventana, .modal .modal-dialog'
      ).forEach(ajustar);
    });
  };

  const actualizarVista = (): void => {
    revisar();
    if (tickPendiente) return;
    tickPendiente = true;
    requestAnimationFrame(() => {
      tickPendiente = false;
      appRef.tick();
    });
  };

  const cambios = new MutationObserver(actualizarVista);
  cambios.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true
  });

  window.addEventListener('resize', actualizarVista);
  document.addEventListener('shown.bs.modal', revisar);
  revisar();
}

bootstrapApplication(App, appConfig)
  .then(instalarAjusteDeModales)
  .catch((err) => console.error(err));