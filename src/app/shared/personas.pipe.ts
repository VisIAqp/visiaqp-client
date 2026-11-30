import { Pipe, PipeTransform } from '@angular/core';

const enteros = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 0 });

export function formatearPersonas(valor: number): string {
  const entero = enteros.format(valor);
  return Number.isInteger(valor) ? entero : `≈ ${entero}`;
}

@Pipe({ name: 'personas' })
export class PersonasPipe implements PipeTransform {
  transform(valor: number | null | undefined): string | null {
    return valor == null ? null : formatearPersonas(valor);
  }
}
