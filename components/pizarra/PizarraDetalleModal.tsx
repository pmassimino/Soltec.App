// components/pizarra/PizarraDetalleModal.tsx
// Hoja inferior con el detalle de precios de pizarra (Disponible / Forward).
import React, { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING, TYPO } from '../../constants/theme';
import { PizarraState } from '../../hooks/PizarraHook';
import { TipoPizarra } from '../../services/PizarraService';
import { TIPOS, UNIDAD, formatPrecio } from './pizarraUi';

interface Props {
  visible: boolean;
  pizarra: PizarraState;
  onClose: () => void;
}

const formatFechaPizarra = (d: Date): string =>
  d.toLocaleDateString('es-AR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });

export const PizarraDetalleModal: React.FC<Props> = ({ visible, pizarra, onClose }) => {
  const insets = useSafeAreaInsets();
  const [tipo, setTipo] = useState<TipoPizarra>('disponible');
  const precios = pizarra[tipo];
  const esForward = tipo === 'forward';

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={[styles.sheet, { paddingBottom: insets.bottom + SPACING.xl }]} onPress={() => {}}>
          <View style={styles.handle} />

          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={TYPO.h2}>Precios pizarra</Text>
              {!!pizarra.fecha && (
                <Text style={[TYPO.caption, { marginTop: 2 }]}>{formatFechaPizarra(pizarra.fecha)}</Text>
              )}
            </View>
            <Pressable
              style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.6 }]}
              onPress={pizarra.recargar}
              accessibilityLabel="Actualizar precios"
              hitSlop={6}
            >
              {pizarra.loading ? (
                <ActivityIndicator size="small" color={COLORS.navy} />
              ) : (
                <Ionicons name="refresh" size={18} color={COLORS.navy} />
              )}
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.6 }]}
              onPress={onClose}
              accessibilityLabel="Cerrar"
              hitSlop={6}
            >
              <Ionicons name="close" size={20} color={COLORS.navy} />
            </Pressable>
          </View>

          {/* Selector Disponible / Forward */}
          <View style={styles.segment}>
            {(Object.keys(TIPOS) as TipoPizarra[]).map((t) => {
              const activo = t === tipo;
              return (
                <Pressable
                  key={t}
                  style={[styles.segmentItem, activo && styles.segmentItemActive]}
                  onPress={() => setTipo(t)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: activo }}
                >
                  <Text style={[styles.segmentText, activo && styles.segmentTextActive]}>{TIPOS[t].label}</Text>
                </Pressable>
              );
            })}
          </View>

          {/* Tabla */}
          <View style={[styles.row, styles.rowHeader]}>
            <Text style={[styles.colCereal, styles.headerText]}>Cereal</Text>
            {esForward && <Text style={[styles.colPosicion, styles.headerText]}>Posición</Text>}
            <Text style={[styles.colPrecio, styles.headerText]}>{TIPOS[tipo].moneda} / {UNIDAD}</Text>
          </View>

          {pizarra.error && precios.length === 0 ? (
            <Text style={styles.mensaje}>No pudimos cargar los precios. Tocá actualizar para reintentar.</Text>
          ) : !pizarra.loading && precios.length === 0 ? (
            <Text style={styles.mensaje}>No hay precios cargados para {TIPOS[tipo].label.toLowerCase()}.</Text>
          ) : (
            precios.map((p) => (
              <View key={p.id} style={styles.row}>
                <Text style={[styles.colCereal, TYPO.bodyStrong]}>{p.cereal}</Text>
                {esForward && <Text style={[styles.colPosicion, styles.posicion]}>{p.posicion ?? '-'}</Text>}
                <Text style={[styles.colPrecio, styles.precio]}>{formatPrecio(p)}</Text>
              </View>
            ))
          )}

          <Text style={styles.nota}>Precios por quintal. Valores de referencia, sujetos a confirmación.</Text>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(11,37,69,0.55)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    paddingTop: SPACING.md,
    paddingHorizontal: SPACING.xl,
    maxHeight: '80%',
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    marginBottom: SPACING.lg,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.lg },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.bg,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: SPACING.sm,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.md,
    padding: 3,
    marginBottom: SPACING.md,
  },
  segmentItem: { flex: 1, paddingVertical: SPACING.sm, borderRadius: RADIUS.sm, alignItems: 'center' },
  segmentItemActive: { backgroundColor: COLORS.white },
  segmentText: { fontSize: 14, fontWeight: '600', color: COLORS.textGray },
  segmentTextActive: { color: COLORS.navy, fontWeight: '800' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  rowHeader: { paddingVertical: SPACING.sm },
  headerText: { fontSize: 12, fontWeight: '600', color: COLORS.textGray },
  colCereal: { flex: 1 },
  colPosicion: { width: 110 },
  colPrecio: { width: 110, textAlign: 'right' },
  posicion: { fontSize: 13, color: COLORS.textGray },
  precio: { fontSize: 16, fontWeight: '800', color: COLORS.textDark, fontVariant: ['tabular-nums'] },
  mensaje: { ...TYPO.body, color: COLORS.textGray, paddingVertical: SPACING.xl, textAlign: 'center' },
  nota: { fontSize: 12, color: COLORS.textMuted, marginTop: SPACING.md },
});
