// hooks/PizarraHook.ts
import { useCallback, useEffect, useState } from 'react';
import { PizarraService, PrecioPizarra } from '../services/PizarraService';

const service = new PizarraService();

export interface PizarraState {
  disponible: PrecioPizarra[];
  forward: PrecioPizarra[];
  loading: boolean;
  error: string | null;
  /** Fecha más reciente entre las cotizaciones recibidas */
  fecha: Date | null;
  recargar: () => void;
}

export function usePizarra(): PizarraState {
  const [disponible, setDisponible] = useState<PrecioPizarra[]>([]);
  const [forward, setForward] = useState<PrecioPizarra[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelado = false;
    setLoading(true);
    setError(null);

    Promise.all([service.obtener('disponible'), service.obtener('forward')])
      .then(([d, f]) => {
        if (cancelado) return;
        setDisponible(d);
        setForward(f);
      })
      .catch((err) => {
        if (!cancelado) setError(err instanceof Error ? err.message : 'Error desconocido');
      })
      .finally(() => {
        if (!cancelado) setLoading(false);
      });

    return () => { cancelado = true; };
  }, [version]);

  const recargar = useCallback(() => setVersion((v) => v + 1), []);

  const fechas = [...disponible, ...forward].map((p) => p.fecha.getTime());
  const fecha = fechas.length ? new Date(Math.max(...fechas)) : null;

  return { disponible, forward, loading, error, fecha, recargar };
}
