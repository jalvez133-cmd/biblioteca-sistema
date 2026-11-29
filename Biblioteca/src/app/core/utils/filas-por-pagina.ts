export function filasPorPagina(maximo: number): number {
  if (typeof document === 'undefined') return maximo;

  const host = document.querySelector<HTMLElement>('.contenido > :not(router-outlet)');
  const cajas = Array.from(host?.querySelectorAll<HTMLElement>('.tabla-caja') ?? [])
    .filter(caja => caja.clientHeight > 0 && caja.getClientRects().length > 0);

  if (cajas.length === 0) return maximo;

  const cantidades = cajas.map(caja => {
    const tabla = caja.querySelector('table');
    const altoCabecera = tabla?.tHead?.getBoundingClientRect().height ?? 0;
    const filas = Array.from(tabla?.tBodies[0]?.rows ?? [])
      .map(fila => fila.getBoundingClientRect().height)
      .filter(alto => alto > 0);
    const altoFila = filas.length > 0
      ? Math.max(...filas)
      : Math.max(30, Math.min(40, window.innerHeight * 0.04));
    const altoDisponible = caja.clientHeight - altoCabecera;
    return Math.floor(altoDisponible / altoFila);
  });

  return Math.max(1, Math.min(maximo, ...cantidades));
}