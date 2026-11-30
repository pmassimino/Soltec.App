// services/PizarraService.ts
// Precios de pizarra de cereales (GET /api/cotizacioncereal/pizarra/{idMercado}).
// El endpoint es anónimo, por eso no usa el token de BaseService.
import { API_URL } from '../assets/config/config';

export type TipoPizarra = 'disponible' | 'forward';

/** Código de mercado en la API. Solo se usa internamente, nunca se muestra. */
const MERCADOS: Record<TipoPizarra, string> = {
  disponible: '001',
  forward: '002',
};

interface CotizacionCerealApi {
  id: number;
  fecha: string;
  idCereal: string;
  idMercado: string;
  idMoneda: string;
  precio: number;
  obs: string;
  cereal: { id: string; nombre: string };
  mercado: { id: string; nombre: string };
}

export interface PrecioPizarra {
  id: number;
  tipo: TipoPizarra;
  cereal: string;
  precio: number;
  /** Forward: posición (ej. "May 27") */
  posicion?: string;
  fecha: Date;
}

// Nombres de cereal con acentos correctos
const NOMBRES: Record<string, string> = { MAIZ: 'Maíz' };
const nombreCereal = (n: string): string => {
  const key = n.trim().toUpperCase();
  return NOMBRES[key] ?? key.charAt(0) + key.slice(1).toLowerCase();
};

export class PizarraService {
  async obtener(tipo: TipoPizarra): Promise<PrecioPizarra[]> {
    const response = await fetch(`${API_URL}/api/cotizacioncereal/pizarra/${MERCADOS[tipo]}`);
    if (!response.ok) {
      throw new Error(`Error ${response.status}: ${response.statusText}`);
    }
    const data: CotizacionCerealApi[] = await response.json();
    return data
      .filter((c) => c.precio > 0) // sin cotización cargada
      .map((c) => ({
        id: c.id,
        tipo,
        cereal: nombreCereal(c.cereal?.nombre ?? c.idCereal),
        precio: c.precio,
        posicion: c.obs?.trim() || undefined,
        fecha: new Date(c.fecha),
      }));
  }
}
