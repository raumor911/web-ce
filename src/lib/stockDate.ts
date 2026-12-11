/** Fecha del inventario (AAAA-MM-DD) en texto, sin corrimiento por zona horaria. */
export const formatStockDate = (isoDate: string) =>
  new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${isoDate}T00:00:00Z`));
