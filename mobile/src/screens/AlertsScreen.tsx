import React, { useMemo } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAlerts, useDeleteAlert } from '../hooks/useAlerts';
import { useProfiles } from '../hooks/useProfiles';
import { useColors } from '../hooks/useColors';
import { Button } from '../components/Button';
import { SymbolBadge } from '../components/SymbolBadge';
import { AppColors, font, radius, shadow, spacing } from '../theme';
import { Alert as AlertModel } from '../types';
import { AlertsStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<AlertsStackParamList, 'AlertsList'>;

export function AlertsScreen({ navigation }: Props) {
  const colors = useColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const insets = useSafeAreaInsets();
  const { alerts, isLoading, refetch } = useAlerts();
  const profiles = useProfiles();
  const deleteAlert = useDeleteAlert();

  return (
    <View style={styles.container}>
      <FlatList
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + spacing.sm },
        ]}
        data={alerts}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={<Text style={styles.title}>Mis alertas</Text>}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={refetch}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          !isLoading ? (
            <Text style={styles.empty}>
              No tienes alertas todavía. Crea la primera abajo.
            </Text>
          ) : null
        }
        renderItem={({ item }) => (
          <AlertRow
            alert={item}
            logo={profiles[item.symbol]?.logo}
            colors={colors}
            styles={styles}
            onDelete={() => deleteAlert.mutate(item.id)}
          />
        )}
      />
      <View style={styles.footer}>
        <Button
          title="Nueva alerta"
          onPress={() => navigation.navigate('CreateAlert')}
        />
      </View>
    </View>
  );
}

function AlertRow({
  alert,
  logo,
  colors,
  styles,
  onDelete,
}: {
  alert: AlertModel;
  logo?: string;
  colors: AppColors;
  styles: ReturnType<typeof makeStyles>;
  onDelete: () => void;
}) {
  const triggered = alert.status === 'triggered';
  const condition =
    alert.direction === 'above' ? 'por encima de' : 'por debajo de';
  return (
    <View style={styles.row}>
      <SymbolBadge symbol={alert.symbol} logo={logo} />
      <View style={styles.rowMain}>
        <Text style={styles.symbol}>{alert.symbol}</Text>
        <Text style={styles.condition}>
          {condition} ${alert.targetPrice.toFixed(2)}
        </Text>
      </View>
      <View style={styles.rowRight}>
        <Text
          style={[
            styles.status,
            { color: triggered ? colors.positive : colors.textMuted },
          ]}>
          {triggered ? 'Disparada' : 'Activa'}
        </Text>
        <Pressable onPress={onDelete} hitSlop={8}>
          <Text style={styles.delete}>Eliminar</Text>
        </Pressable>
      </View>
    </View>
  );
}

const makeStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { paddingHorizontal: spacing.md, paddingBottom: 110 },
    title: {
      color: colors.text,
      fontSize: font.title,
      fontWeight: '800',
      marginBottom: spacing.lg,
    },
    empty: {
      color: colors.textMuted,
      textAlign: 'center',
      marginTop: spacing.xl,
      fontSize: font.body,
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
    rowMain: { flex: 1, marginLeft: spacing.md },
    symbol: { color: colors.text, fontSize: font.large, fontWeight: '700' },
    condition: { color: colors.textMuted, marginTop: 2, fontSize: font.small },
    rowRight: { alignItems: 'flex-end' },
    status: { fontSize: font.small, fontWeight: '700', marginBottom: 4 },
    delete: { color: colors.negative, fontSize: font.small, fontWeight: '600' },
    footer: {
      position: 'absolute',
      left: spacing.md,
      right: spacing.md,
      bottom: spacing.lg,
    },
  });
