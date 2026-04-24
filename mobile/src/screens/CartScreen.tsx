import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { QuantityStepper } from '../components/QuantityStepper';
import { useCart } from '../context/CartContext';
import { formatPrice, theme } from '../theme/theme';
import type { RootStackParamList } from '../navigation/types';

export function CartScreen() {
  const { items, setQuantity, remove, total } = useCart();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  if (items.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Your cart is empty.</Text>
        <TouchableOpacity
          style={styles.linkButton}
          onPress={() => navigation.navigate('Tabs', { screen: 'Shop' })}
        >
          <Text style={styles.linkText}>Browse products</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <FlatList
        data={items}
        keyExtractor={(i) => String(i.product.id)}
        contentContainerStyle={{ padding: theme.spacing(1.5) }}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Image source={{ uri: item.product.imageUrl }} style={styles.image} />
            <View style={styles.info}>
              <Text style={styles.name} numberOfLines={2}>
                {item.product.name}
              </Text>
              <Text style={styles.price}>
                {formatPrice(item.product.listPrice * item.quantity)}
              </Text>
              <View style={styles.actions}>
                <QuantityStepper
                  value={item.quantity}
                  onChange={(q) => setQuantity(item.product.id, q)}
                  min={0}
                />
                <TouchableOpacity onPress={() => remove(item.product.id)}>
                  <Text style={styles.removeText}>Remove</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      />
      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatPrice(total)}</Text>
        </View>
        <TouchableOpacity
          style={styles.checkoutBtn}
          onPress={() => navigation.navigate('Checkout')}
        >
          <Text style={styles.checkoutText}>Checkout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: theme.colors.bg },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emptyText: { color: theme.colors.muted, marginBottom: theme.spacing(2) },
  linkButton: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  linkText: { color: theme.colors.text, fontWeight: '600' },
  row: {
    flexDirection: 'row',
    padding: theme.spacing(1.25),
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  image: {
    width: 72,
    height: 72,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.border,
  },
  info: { flex: 1, marginLeft: theme.spacing(1.5) },
  name: { fontWeight: '600', color: theme.colors.text },
  price: { color: theme.colors.accent, fontWeight: '700', marginTop: 4 },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: theme.spacing(1),
  },
  removeText: { color: theme.colors.danger },
  footer: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    padding: theme.spacing(2),
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: theme.spacing(1.5) },
  totalLabel: { fontWeight: '600', color: theme.colors.text, fontSize: 16 },
  totalValue: { fontWeight: '800', color: theme.colors.text, fontSize: 18 },
  checkoutBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  checkoutText: { color: theme.colors.onPrimary, fontWeight: '700', fontSize: 16 },
});
