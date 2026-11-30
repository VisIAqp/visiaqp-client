import { inject, Injectable } from '@angular/core';
import { map, of, switchMap } from 'rxjs';
import { Api } from '../api/api';
import { DatosOcupacionReciente, DistribucionNivel, FiltrosMetricas, FiltrosOrigenMetricas, MedicionAgregada, PaginaCamaras,
  PaginaMetricas, PaginaOcupacionZonas, PatronHorario, PatronZona, PuntoSerie, ResumenMetricas } from '../models/metricas.model';

@Injectable({ providedIn: 'root' })
export class MetricasService {
  private api = inject(Api);
  resumen(filtros: FiltrosMetricas) {
    return this.api.get<ResumenMetricas>('/metricas/resumen', { ...filtros });
  }
  series(filtros: FiltrosMetricas, desplazamiento = 0, limite = 200) {
    return this.api.get<PaginaMetricas<PuntoSerie>>('/metricas/series', { ...filtros, desplazamiento, limite });
  }
  ocupacionReciente({ id_zona, id_camara, id_procesamiento, tipo_fuente }: FiltrosOrigenMetricas) {
    return this.api.get<DatosOcupacionReciente>('/metricas/ocupacion-reciente', {
      id_zona, id_camara, id_procesamiento, tipo_fuente,
    });
  }
  ocupacionZonas(filtros: Partial<FiltrosMetricas>, vista: 'historico' | 'reciente' | 'comparacion' | 'comparacion_reciente',
    desplazamiento = 0, limite = 200) {
    return this.api.get<PaginaOcupacionZonas>('/metricas/ocupacion-zonas', {
      ...filtros, vista, desplazamiento, limite,
    });
  }
  comparativas(filtros: FiltrosMetricas, desplazamiento = 0) {
    return this.api.get<PaginaMetricas<MedicionAgregada>>('/metricas/comparativas', { ...filtros, desplazamiento, limite: 100 });
  }
  patrones(filtros: FiltrosMetricas, desplazamiento = 0) {
    return this.api.get<PaginaMetricas<PatronHorario>>('/metricas/patrones', { ...filtros, desplazamiento, limite: 200 });
  }
  patronesZona(filtros: FiltrosMetricas) {
    return this.api.get<PatronZona[]>('/metricas/patrones-zona', { ...filtros });
  }
  distribucion(filtros: FiltrosMetricas, desplazamiento = 0) {
    return this.api.get<PaginaMetricas<DistribucionNivel>>('/metricas/distribucion-niveles', { ...filtros, desplazamiento, limite: 100 });
  }
  estadoCamaras(filtros: { id_zona?: number; id_camara?: number } = {}, desplazamiento = 0) {
    return this.api.get<PaginaCamaras>('/metricas/estado-camaras', {
      ...filtros, desplazamiento, limite: 100,
    }).pipe(map((pagina) => ({
      ...pagina,
      datos: pagina.datos.map((estado) => ({
        ...estado, ultima_medicion: estado.ultima_medicion ?? null,
      })),
    })));
  }
  ultimaSerie(filtros: FiltrosMetricas) {
    return this.series(filtros, 0, 1).pipe(switchMap((pagina) =>
      pagina.total > 1 ? this.series(filtros, pagina.total - 1, 1) : of(pagina)));
  }
}
