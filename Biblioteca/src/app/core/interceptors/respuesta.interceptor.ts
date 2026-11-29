import { HttpEvent, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, tap, throwError } from 'rxjs';
import { AvisosGlobalService } from '../services/avisos-global.service';
import { mensajeDeError } from '../utils/mensaje-error';

export const respuestaInterceptor: HttpInterceptorFn = (req, next) => {
  const avisos = inject(AvisosGlobalService);
  const esOperacion = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);
  const esLogin = req.url.includes('/auth/login');

  return next(req).pipe(
    tap((evento: HttpEvent<unknown>) => {
      if (esLogin || !esOperacion || !(evento instanceof HttpResponse)) return;

      console.log('Respuesta del backend:', evento.body);
      if (req.url.includes('/asignaciones/')) return;
      const cuerpo = evento.body as { message?: unknown; mensaje?: unknown } | null;
      const mensaje = cuerpo?.message ?? cuerpo?.mensaje;
      avisos.mostrarExito(
        typeof mensaje === 'string' && mensaje.trim()
          ? mensaje
          : 'Operación realizada correctamente.'
      );
    }),
    catchError((err: unknown) => {
      console.log('Error devuelto por el backend:', err);
      if (!esLogin) avisos.mostrarError(mensajeDeError(err, 'No se pudo completar la operación.'));
      return throwError(() => err);
    })
  );
};





