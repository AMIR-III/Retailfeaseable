import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { getProduct } from '../api/products';
import type { Product } from '../api/types';
import { QuantityStepper } from '../components/QuantityStepper';
import { useCart } from '../context/CartContext';
import { formatPrice, theme } from '../theme/theme';
import type { RootStackParamList } from '../navigation/types';

export function ProductDetailScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'ProductDetail'>>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { add } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setProduct(await getProduct(route.params.productId));
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load product');
      } finally {
        setLoading(false);
      }
    })();
  }, [route.params.productId]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }
  if (error || !product) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error ?? 'Product not found.'}</Text>
      </View>
    );
  }

  const onAdd = () => {
    add(product, quantity);
    navigation.navigate('Tabs', { screen: 'Cart' });
  };

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={{ paddingBottom: theme.spacing(4) }}>
      <Image source={{ uri: product.imageUrl }} style={styles.image} resizeMode="cover" />
      <View style={styles.body}>
        <Text style={styles.name}>{product.name}</Text>
        {product.defaultCode ? (
          <Text style={styles.sku}>SKU: {product.defaultCode}</Text>
        ) : null}
        <Text style={styles.price}>{formatPrice(product.listPrice)}</Text>
        {product.description ? (
          <Text style={styles.description}>{product.description}</Text>
        ) : null}

        <View style={styles.row}>
          <Text style={styles.label}>Quantity</Text>
          <QuantityStepper value={quantity} onChange={setQuantity} min={1} />
        </View>

        <TouchableOpacity style={styles.button} onPress={onAdd}>
          <Text style={styles.buttonText}>Add to cart</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: theme.colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', aspectRatio: 1, backgroundColor: theme.colors.border },
  body: { padding: theme.spacing(2) },
  name: { fontSize: 22, fontWeight: '700', color: theme.colors.text },
  sku: { color: theme.colors.muted, marginTop: 4 },
  price: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.accent,
    marginTop: theme.spacing(1),
  },
  description: {
    color: theme.colors.text,
    marginTop: theme.spacing(1.5),
    lineHeight: 22,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: theme.spacing(2.5),
  },
  label: { color: theme.colors.text, fontWeight: '600' },
  button: {
    marginTop: theme.spacing(3),
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonText: { color: theme.colors.onPrimary, fontWeight: '700', fontSize: 16 },
  error: { color: theme.colors.danger },
});
