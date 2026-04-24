import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { listMyOrders } from '../api/orders';
import type { SaleOrder } from '../api/types';
import { useAuth } from '../context/AuthContext';
import { formatPrice, theme } from '../theme/theme';

export function OrdersScreen() {
  const { session } = useAuth();
  const [orders, setOrders] = useState<SaleOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!session) return;
    setError(null);
    try {
      setOrders(await listMyOrders(session.partnerId));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load orders');
    }
  }, [session]);

  useEffect(() => {
    (async () => {
      await load();
      setLoading(false);
    })();
  }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        data={orders}
        keyExtractor={(o) => String(o.id)}
        contentContainerStyle={{ padding: theme.spacing(1.5) }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={<Text style={styles.empty}>No orders yet.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.headerRow}>
              <Text style={styles.orderName}>{item.name}</Text>
              <Text style={styles.state}>{item.state}</Text>
            </View>
            <Text style={styles.date}>{new Date(item.dateOrder).toLocaleString()}</Text>
            <Text style={styles.amount}>{formatPrice(item.amountTotal)}</Text>
            {item.lines.slice(0, 3).map((l, idx) => (
              <Text key={idx} style={styles.line} numberOfLines={1}>
                {l.quantity} × {l.name}
              </Text>
            ))}
            {item.lines.length > 3 ? (
              <Text style={styles.more}>+{item.lines.length - 3} more</Text>
            ) : null}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: theme.colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  error: { color: theme.colors.danger, padding: theme.spacing(2) },
  empty: { textAlign: 'center', color: theme.colors.muted, marginTop: theme.spacing(4) },
  card: {
    padding: theme.spacing(1.5),
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    marginBottom: theme.spacing(1.25),
    backgroundColor: theme.colors.surface,
  },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between' },
  orderName: { fontWeight: '700', color: theme.colors.text },
  state: { color: theme.colors.muted, textTransform: 'uppercase', fontSize: 12 },
  date: { color: theme.colors.muted, marginTop: 2 },
  amount: { color: theme.colors.accent, fontWeight: '700', marginTop: 4 },
  line: { color: theme.colors.text, marginTop: 4 },
  more: { color: theme.colors.muted, marginTop: 4 },
});
