import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EjemplarDigital, PublicoService } from '../../../core/services/publico.service';

@Component({
  selector: 'app-visor-ejemplar',
  imports: [RouterLink],
  templateUrl: './visor-ejemplar.html',
  styleUrl: './visor-ejemplar.css'
})
export class VisorEjemplarComponent implements OnInit, OnDestroy {
  ejemplar: EjemplarDigital | null = null;
  pdfUrl: SafeResourceUrl | null = null;
  cargando = true;
  error = '';
  private urlObjeto = '';

  private readonly ruta = inject(ActivatedRoute);
  private readonly publicoService = inject(PublicoService);
  private readonly sanitizer = inject(DomSanitizer);

  ngOnInit() {
    const codt = Number(this.ruta.snapshot.paramMap.get('codt'));
    if (!codt) {
      this.cargando = false;
      this.error = 'El ejemplar solicitado no es válido.';
      return;
    }

    this.publicoService.detalle(codt).subscribe({
      next: detalle => {
        this.ejemplar = detalle;
        if (!detalle.documentoDigital) {
          this.cargando = false;
          return;
        }
        this.publicoService.archivo(codt).subscribe({
          next: blob => {
            this.urlObjeto = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
            this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.urlObjeto);
            this.cargando = false;
          },
          error: () => {
            this.error = 'No se pudo abrir el documento digital.';
            this.cargando = false;
          }
        });
      },
      error: () => {
        this.error = 'El ejemplar no existe o ya no está disponible.';
        this.cargando = false;
      }
    });
  }

  ngOnDestroy() {
    if (this.urlObjeto) URL.revokeObjectURL(this.urlObjeto);
  }

  fechaCorta(fecha: string | null): string {
    if (!fecha) return 'sin fecha';
    const [anio, mes, dia] = fecha.split('-');
    return `${dia}/${mes}/${anio}`;
  }
}