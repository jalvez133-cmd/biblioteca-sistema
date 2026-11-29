import { HttpErrorResponse } from '@angular/common/http';


export function mensajeDeError(err: unknown, porDefecto = 'Ocurrió un error. Intente nuevamente.'): string {
  if (err instanceof HttpErrorResponse) {

    if (err.status === 0) {
      return 'No hay conexión con el servidor. Verifique que el backend esté en ejecución.';
    }

    const cuerpo = err.error;
    const mensaje = cuerpo?.message ?? cuerpo?.mensaje;
    if (typeof mensaje === 'string' && mensaje.trim() !== '') {
      return mensaje;
    }

    if (err.status === 401) {
      return 'Su sesión expiró o no está autorizado. Inicie sesión nuevamente.';
    }
    if (err.status === 403) {
      return 'No tiene permiso para realizar esta operación.';
    }
    if (err.status === 413) {
      return 'El archivo supera el tamaño permitido.';
    }
    if (err.status >= 500) {
      return 'Error en el servidor. Intente más tarde.';
    }
  }
  return porDefecto;
}