import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { useAuth } from '../context/AuthContext';
import { theme } from '../theme/theme';

export function AccountScreen() {
  const { session, signOut } = useAuth();

  return (
    <View style={styles.wrap}>
      <View style={styles.card}>
        <Text style={styles.label}>Signed in as</Text>
        <Text style={styles.name}>{session?.name ?? 'Guest'}</Text>
        <Text style={styles.email}>{session?.username}</Text>
      </View>

      <TouchableOpacity style={styles.signOut} onPress={signOut}>
        <Text style={styles.signOutText}>Sign out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: theme.colors.bg, padding: theme.spacing(2) },
  card: {
    padding: theme.spacing(2),
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
  },
  label: { color: theme.colors.muted, fontSize: 12, textTransform: 'uppercase' },
  name: { color: theme.colors.text, fontSize: 20, fontWeight: '700', marginTop: 4 },
  email: { color: theme.colors.muted, marginTop: 2 },
  signOut: {
    marginTop: theme.spacing(2),
    borderWidth: 1,
    borderColor: theme.colors.danger,
    borderRadius: theme.radius.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  signOutText: { color: theme.colors.danger, fontWeight: '700' },
});
