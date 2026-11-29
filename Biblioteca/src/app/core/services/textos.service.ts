
import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface TextoFila {
  codt: number;
  titulo: string;
  resumen: string;
  isbn: string;
  edicion: number;
  fechapub: string;
  coda: number;
  area: string;
  code: number;
  editorial: string;
  tipos: string;
  autores: string;
  estado: number;
}

export interface ItemCombo {
  id: number;
  nombre: string;
}

export interface TipoTexto {
  codtipo: number;
  nombre: string;
  estado: number;
  sw: number;
}

export interface AutorTexto {
  coda: number;
  nombre: string;
  ap: string;
  am: string;
  genero: string;
  estado: number;
}

export interface TextoGuardar {
  titulo: string;
  resumen: string;
  isbn: string;
  edicion: number | null;
  fechapub: string | null;
  coda: number;
  code: number;
  codtipo: number;
  autores: number[];
}

@Injectable({
  providedIn: 'root'
})
export class TextosService {

  private readonly http = inject(HttpClient);

  private readonly urlTexto = `${environment.apiUrl}/textos`;
  private readonly urlArea = `${environment.apiUrl}/areas`;
  private readonly urlEditorial = `${environment.apiUrl}/editoriales`;
  private readonly urlAutor = `${environment.apiUrl}/autores`;
  private readonly urlTipo = `${environment.apiUrl}/tipos`;

  listar(
    filtro: string = '',
    modo: string = 'activos',
    editorial?: number,
    area?: number,
    tipo?: number
  ): Observable<TextoFila[]> {

    let params = new HttpParams()
      .set('filtro', filtro)
      .set('modo', modo);

    if (editorial != null) {
      params = params.set('editorial', editorial);
    }

    if (area != null) {
      params = params.set('area', area);
    }

    if (tipo != null) {
      params = params.set('tipo', tipo);
    }

    return this.http.get<TextoFila[]>(
      `${this.urlTexto}/listar`,
      { params }
    );
  }

  listarAreas(): Observable<any[]> {
    return this.http.get<any[]>(`${this.urlArea}/activas`);
  }

  listarEditoriales(): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.urlEditorial}/buscar`,
      { params: { filtro: '', estado: 1 } }
    );
  }

  listarAutores(): Observable<AutorTexto[]> {
    return this.http.get<AutorTexto[]>(
      `${this.urlAutor}/buscar`,
      { params: { filtro: '', estado: 1 } }
    );
  }

  listarTipos(): Observable<TipoTexto[]> {
    return this.http.get<TipoTexto[]>(
      `${this.urlTipo}/buscar`,
      { params: { filtro: '', estado: 1 } }
    );
  }

  buscar(codt: number): Observable<any> {
    return this.http.get(`${this.urlTexto}/${codt}`);
  }

  registrar(texto: TextoGuardar, archivo?: File): Observable<number> {
    const formData = this.armarFormulario(texto, archivo);

    return this.http.post<number>(
      `${this.urlTexto}/registrar`,
      formData
    );
  }

  editar(
    codt: number,
    texto: TextoGuardar,
    archivo?: File
  ): Observable<void> {

    const formData = this.armarFormulario(texto, archivo);

    return this.http.put<void>(
      `${this.urlTexto}/editar/${codt}`,
      formData
    );
  }

  cambiarEstado(codt: number, estado: number): Observable<void> {
    return this.http.put<void>(
      `${this.urlTexto}/estado/${codt}/${estado}`,
      {}
    );
  }

  private armarFormulario(
    texto: TextoGuardar,
    archivo?: File
  ): FormData {

    const formData = new FormData();

    formData.append(
      'texto',
      new Blob(
        [JSON.stringify(texto)],
        { type: 'application/json' }
      )
    );

    if (archivo) {
      formData.append('archivo', archivo);
    }

    return formData;
  }
}


