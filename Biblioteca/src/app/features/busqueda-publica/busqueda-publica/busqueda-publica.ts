import { filasPorPagina } from '../../../core/utils/filas-por-pagina';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CombosPublicos, EjemplarDigital, PublicoService } from '../../../core/services/publico.service';

@Component({
  selector: 'app-busqueda-publica',
  imports: [FormsModule, RouterLink],
  templateUrl: './busqueda-publica.html',
  styleUrl: './busqueda-publica.css'
})
export class BusquedaPublicaComponent implements OnInit {

  
  titulo = '';
  autor = '';
  coda = 0;
  code = 0;
  codtipo = 0;

  combos: CombosPublicos = { areas: [], editoriales: [], tipos: [] };
  resultados: EjemplarDigital[] = [];
  paginaActual = 1;
  get porPagina(): number { return filasPorPagina(10); }
  error = '';
  private readonly publicoService = inject(PublicoService);

  ngOnInit() {
    this.publicoService.getCombos().subscribe({
      next: d => this.combos = d,
      error: () => this.error = 'No se pudieron cargar los filtros.'
    });
    this.buscar();
  }

limpiarFiltros(): void {
    this.titulo = '';
    this.autor = '';
    this.coda = 0;
    this.code = 0;
    this.codtipo = 0;
    this.buscar();
  }
  buscar() {
    this.error = '';
    this.publicoService
      .buscar(this.titulo, this.autor, this.coda, this.code, this.codtipo)
      .subscribe({
        next: datos => {
          this.resultados = datos;
          this.paginaActual = 1;
        },
        error: () => this.error = 'No se pudo realizar la búsqueda.'
      });
  }

  fechaCorta(fecha: string | null): string {
    if (!fecha) {
      return 'sin fecha';
    }
    const [anio, mes, dia] = fecha.split('-');
    return `${dia}/${mes}/${anio}`;
  }

  
  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.resultados.length / this.porPagina));
  }

  get paginas(): number[] {
    return Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
  }

  get resultadosPagina(): EjemplarDigital[] {
    const inicio = (this.paginaActual - 1) * this.porPagina;
    return this.resultados.slice(inicio, inicio + this.porPagina);
  }

  irPagina(n: number) {
    if (n >= 1 && n <= this.totalPaginas) {
      this.paginaActual = n;
    }
  }
}