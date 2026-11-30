// components/pizarra/PizarraBanner.tsx
// Banner fijo bajo el header con los precios de pizarra
// desplazándose. Al tocarlo abre el detalle (PizarraDetalleModal).
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING } from '../../constants/theme';
import { usePizarra } from '../../hooks/PizarraHook';
import { PrecioPizarra } from '../../services/PizarraService';
import { PizarraDetalleModal } from './PizarraDetalleModal';
import { TipoTag, UNIDAD, formatPrecio } from './pizarraUi';

const VELOCIDAD = 40; // px por segundo

const TickerItem: React.FC<{ item: PrecioPizarra }> = ({ item }) => (
  <View style={styles.item}>
    <TipoTag tipo={item.tipo} small />
    <Text style={styles.itemCereal}>{item.cereal}</Text>
    <Text style={styles.itemPrecio}>{formatPrecio(item)}</Text>
    <Text style={styles.itemUnidad}>/{UNIDAD}</Text>
    {!!item.posicion && <Text style={styles.itemPosicion}>{item.posicion}</Text>}
  </View>
);

export const PizarraBanner: React.FC = () => {
  const pizarra = usePizarra();
  const [detalleVisible, setDetalleVisible] = useState(false);
  const [anchoContenido, setAnchoContenido] = useState(0);
  const offset = useRef(new Animated.Value(0)).current;

  const items = [...pizarra.disponible, ...pizarra.forward];

  // Desplazamiento continuo: mueve una copia completa y vuelve a empezar
  useEffect(() => {
    if (!anchoContenido) return;
    offset.setValue(0);
    const anim = Animated.loop(
      Animated.timing(offset, {
        toValue: -anchoContenido,
        duration: (anchoContenido / VELOCIDAD) * 1000,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== 'web',
      })
    );
    anim.start();
    return () => anim.stop();
  }, [anchoContenido, offset]);

  // Sin datos ni carga: no ocupa lugar en pantalla
  if (!pizarra.loading && items.length === 0) return null;

  return (
    <>
      <Pressable
        style={({ pressed }) => [styles.bar, pressed && { opacity: 0.85 }]}
        onPress={() => setDetalleVisible(true)}
        accessibilityRole="button"
        accessibilityLabel="Ver precios de pizarra"
      >
        <View style={styles.label}>
          <Ionicons name="trending-up" size={15} color={COLORS.gold} />
          <Text style={styles.labelText}>Pizarra</Text>
        </View>

        <View style={styles.ticker}>
          {pizarra.loading && items.length === 0 ? (
            <Text style={styles.cargando}>Cargando precios…</Text>
          ) : (
            <Animated.View style={[styles.track, { transform: [{ translateX: offset }] }]}>
              <View
                style={styles.copia}
                onLayout={(e) => setAnchoContenido(Math.round(e.nativeEvent.layout.width))}
              >
                {items.map((it) => <TickerItem key={`a${it.id}`} item={it} />)}
              </View>
              <View style={styles.copia}>
                {items.map((it) => <TickerItem key={`b${it.id}`} item={it} />)}
              </View>
            </Animated.View>
          )}
        </View>

        <Ionicons name="chevron-down" size={16} color={COLORS.textOnDarkMuted} style={styles.chevron} />
      </Pressable>

      <PizarraDetalleModal
        visible={detalleVisible}
        pizarra={pizarra}
        onClose={() => setDetalleVisible(false)}
      />
    </>
  );
};

const ALTO = 36;

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: ALTO,
    backgroundColor: COLORS.navy,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.navyBorder,
  },
  label: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.md,
    height: '100%',
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: COLORS.navyBorder,
  },
  labelText: { color: COLORS.white, fontSize: 12, fontWeight: '800' },
  ticker: { flex: 1, height: '100%', overflow: 'hidden', justifyContent: 'center' },
  track: { position: 'absolute', left: 0, top: 0, bottom: 0, flexDirection: 'row', alignItems: 'center' },
  copia: { flexDirection: 'row', alignItems: 'center' },
  cargando: { color: COLORS.textOnDarkMuted, fontSize: 12, paddingHorizontal: SPACING.md },
  item: { flexDirection: 'row', alignItems: 'center', marginLeft: SPACING.lg, flexShrink: 0 },
  itemCereal: { color: COLORS.textOnDarkMuted, fontSize: 12, fontWeight: '600', marginLeft: 6 },
  itemPrecio: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '800',
    marginLeft: 5,
    fontVariant: ['tabular-nums'],
  },
  itemUnidad: { color: COLORS.textOnDarkMuted, fontSize: 11, marginLeft: 1 },
  itemPosicion: { color: COLORS.textOnDarkMuted, fontSize: 11, marginLeft: 4 },
  chevron: { paddingHorizontal: SPACING.sm },
});
