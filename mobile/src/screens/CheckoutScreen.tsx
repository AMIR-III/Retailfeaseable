import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as WebBrowser from 'expo-web-browser';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { createDraftOrder, webCheckoutUrl } from '../api/orders';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatPrice, theme } from '../theme/theme';
import type { RootStackParamList } from '../navigation/types';

export function CheckoutScreen() {
  const { items, total, clear } = useCart();
  const { session } = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [submitting, setSubmitting] = useState(false);

  const placeOrder = async () => {
    if (!session) return;
    setSubmitting(true);
    try {
      const id = await createDraftOrder(session.partnerId, items);
      clear();
      Alert.alert('Order placed', `Draft order #${id} was created. We'll contact you to confirm.`);
      navigation.navigate('Tabs', { screen: 'Orders' });
    } catch (e) {
      Alert.alert(
        'Could not create order',
        e instanceof Error ? e.message : 'Unknown error — try the web checkout instead.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const payOnWeb = async () => {
    await WebBrowser.openBrowserAsync(webCheckoutUrl());
  };

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={{ padding: theme.spacing(2) }}>
      <Text style={styles.heading}>Order summary</Text>
      {items.map((item) => (
        <View key={item.product.id} style={styles.row}>
          <Text style={styles.rowName} numberOfLines={1}>
            {item.quantity} × {item.product.name}
          </Text>
          <Text style={styles.rowValue}>
            {formatPrice(item.product.listPrice * item.quantity)}
          </Text>
        </View>
      ))}
      <View style={[styles.row, styles.totalRow]}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>{formatPrice(total)}</Text>
      </View>

      <Text style={styles.heading}>Account</Text>
      <Text style={styles.meta}>
        {session ? `Signed in as ${session.name}` : 'Not signed in'}
      </Text>

      <TouchableOpacity
        style={styles.primary}
        onPress={placeOrder}
        disabled={submitting || items.length === 0}
      >
        {submitting ? (
          <ActivityIndicator color={theme.colors.onPrimary} />
        ) : (
          <Text style={styles.primaryText}>Place order</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondary} onPress={payOnWeb}>
        <Text style={styles.secondaryText}>Pay on besupply.be instead</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: theme.colors.bg },
  heading: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
    marginTop: theme.spacing(2),
    marginBottom: theme.spacing(1),
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  rowName: { color: theme.colors.text, flex: 1, marginRight: 8 },
  rowValue: { color: theme.colors.text, fontWeight: '600' },
  totalRow: { borderBottomWidth: 0, paddingTop: theme.spacing(1.5) },
  totalLabel: { fontWeight: '700', fontSize: 16 },
  totalValue: { fontWeight: '800', fontSize: 18, color: theme.colors.accent },
  meta: { color: theme.colors.muted },
  primary: {
    marginTop: theme.spacing(3),
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryText: { color: theme.colors.onPrimary, fontWeight: '700', fontSize: 16 },
  secondary: {
    marginTop: theme.spacing(1.5),
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryText: { color: theme.colors.text, fontWeight: '600' },
});
