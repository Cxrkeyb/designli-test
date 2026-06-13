import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LogOut, Search } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useStocks } from '../hooks/useStocks';
import { useProfiles } from '../hooks/useProfiles';
import { useAuthStore } from '../store/auth.store';
import { useColors } from '../hooks/useColors';
import { PriceChange } from '../components/PriceChange';
import { SymbolBadge } from '../components/SymbolBadge';
import { Sparkline } from '../components/Sparkline';
import { FeaturedCard } from '../components/FeaturedCard';
import { MarketHeatmap } from '../components/MarketHeatmap';
import { companyName } from '../utils/companyName';
import { AppColors, font, radius, shadow, spacing } from '../theme';
import { Quote } from '../types';
import { StocksStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<StocksStackParamList, 'StocksList'>;

export function StocksScreen({ navigation }: Props) {
  const colors = useColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const insets = useSafeAreaInsets();
  const { quotes, sparks, isLoading, refetch } = useStocks();
  const profiles = useProfiles();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [search, setSearch] = useState('');

  const open = useCallback(
    (symbol: string) => navigation.navigate('StockDetail', { symbol }),
    [navigation],
  );

  const q = search.trim().toLowerCase();
  const filtered = q
    ? quotes.filter(
        (x) =>
          x.symbol.toLowerCase().includes(q) ||
          companyName(x.symbol).toLowerCase().includes(q),
      )
    : quotes;

  const topMover =
    quotes.length > 0
      ? quotes.reduce((a, b) =>
          Math.abs(b.percentChange) > Math.abs(a.percentChange) ? b : a,
        )
      : null;

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + spacing.sm },
      ]}
      data={filtered}
      keyExtractor={(item) => item.symbol}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={refetch}
          tintColor={colors.primary}
        />
      }
      ListHeaderComponent={
        <View>
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>Hola, {user?.name ?? 'trader'}</Text>
              <Text style={styles.subtitle}>Resumen del mercado</Text>
            </View>
            <Pressable
              onPress={() => void logout()}
              hitSlop={8}
              style={styles.iconBtn}>
              <LogOut color={colors.textMuted} size={20} />
            </Pressable>
          </View>

          <View style={styles.searchBar}>
            <Search color={colors.textMuted} size={18} />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar acción"
              placeholderTextColor={colors.textMuted}
              value={search}
              onChangeText={setSearch}
              autoCapitalize="characters"
              autoCorrect={false}
            />
          </View>

          {!q && topMover && (
            <FeaturedCard
              quote={topMover}
              spark={sparks[topMover.symbol] ?? []}
              logo={profiles[topMover.symbol]?.logo}
              onPress={() => open(topMover.symbol)}
            />
          )}

          {!q && quotes.length > 0 && (
            <>
              <Text style={styles.heatLabel}>MAPA DE CALOR</Text>
              <MarketHeatmap
                quotes={quotes}
                profiles={profiles}
                onPressSymbol={open}
              />
            </>
          )}

          <Text style={styles.sectionLabel}>ACCIONES</Text>
        </View>
      }
      renderItem={({ item }) => (
        <StockRow
          quote={item}
          spark={sparks[item.symbol] ?? []}
          logo={profiles[item.symbol]?.logo}
          colors={colors}
          styles={styles}
          onPress={open}
        />
      )}
    />
  );
}

const StockRow = React.memo(function StockRow({
  quote,
  spark,
  logo,
  colors,
  styles,
  onPress,
}: {
  quote: Quote;
  spark: number[];
  logo?: string;
  colors: AppColors;
  styles: ReturnType<typeof makeStyles>;
  onPress: (symbol: string) => void;
}) {
  const positive = quote.change >= 0;
  return (
    <Pressable
      onPress={() => onPress(quote.symbol)}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      <SymbolBadge symbol={quote.symbol} logo={logo} />
      <View style={styles.rowMain}>
        <Text style={styles.symbol}>{quote.symbol}</Text>
        <Text style={styles.name} numberOfLines={1}>
          {companyName(quote.symbol)}
        </Text>
      </View>
      <Sparkline
        data={spark}
        color={positive ? colors.positive : colors.negative}
      />
      <View style={styles.rowRight}>
        <Text style={styles.price}>${quote.current.toFixed(2)}</Text>
        <PriceChange change={quote.change} percentChange={quote.percentChange} />
      </View>
    </Pressable>
  );
});

const makeStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { paddingHorizontal: spacing.md, paddingBottom: spacing.xl },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: spacing.sm,
      marginBottom: spacing.md,
    },
    iconBtn: {
      width: 40,
      height: 40,
      borderRadius: radius.pill,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    greeting: {
      color: colors.text,
      fontSize: font.title,
      fontWeight: '800',
      letterSpacing: -0.5,
    },
    subtitle: { color: colors.textMuted, marginTop: 2, fontSize: font.small },
    searchBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: spacing.md,
      height: 46,
      marginBottom: spacing.lg,
    },
    searchInput: {
      flex: 1,
      marginLeft: spacing.sm,
      color: colors.text,
      fontSize: font.body,
      padding: 0,
    },
    heatLabel: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 1,
      marginBottom: spacing.sm,
    },
    sectionLabel: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 1,
      marginTop: spacing.lg,
      marginBottom: spacing.sm,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: radius.md,
      padding: spacing.md,
      marginBottom: spacing.sm,
      borderWidth: 1,
      borderColor: colors.border,
      ...shadow,
    },
    rowPressed: { opacity: 0.9, transform: [{ scale: 0.985 }] },
    rowMain: { flex: 1, marginLeft: spacing.md },
    symbol: { color: colors.text, fontSize: font.large, fontWeight: '700' },
    name: { color: colors.textMuted, fontSize: font.small, marginTop: 1 },
    rowRight: { alignItems: 'flex-end', marginLeft: spacing.sm },
    price: {
      color: colors.text,
      fontSize: font.body,
      fontWeight: '800',
      marginBottom: 2,
      fontVariant: ['tabular-nums'],
    },
  });
