// components/pizarra/pizarraUi.tsx
// Piezas compartidas entre el banner y el detalle de pizarra.
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../../constants/theme';
import { PrecioPizarra, TipoPizarra } from '../../services/PizarraService';

export const TIPOS: Record<TipoPizarra, { label: string; moneda: string; color: string; bg: string }> = {
  disponible: { label: 'Disponible', moneda: '$', color: COLORS.green, bg: COLORS.greenSoft },
  forward: { label: 'Forward', moneda: 'U$S', color: COLORS.blue, bg: COLORS.blueSoft },
};

/** Los precios de pizarra se informan por quintal */
export const UNIDAD = 'qq';

export const formatPrecio =(p: PrecioPizarra): string => {
  const decimales = p.tipo === 'forward' ? 2 : 0;
  const numero = p.precio.toLocaleString('es-AR', {
    minimumFractionDigits: decimales,
    maximumFractionDigits: 2,
  });
  return `${TIPOS[p.tipo].moneda} ${numero}`;
};

export const TipoTag: React.FC<{ tipo: TipoPizarra; small?: boolean }> = ({ tipo, small }) => (
  <View style={[styles.tag, { backgroundColor: TIPOS[tipo].bg }, small && styles.tagSmall]}>
    <Text style={[styles.tagText, { color: TIPOS[tipo].color }, small && styles.tagTextSmall]}>
      {TIPOS[tipo].label}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  tag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  tagSmall: { paddingHorizontal: 5, paddingVertical: 1, borderRadius: 4 },
  tagText: { fontSize: 12, fontWeight: '700' },
  tagTextSmall: { fontSize: 10 },
});
