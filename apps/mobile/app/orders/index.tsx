import { useEffect, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { getApiClient } from '../../src/lib/api';
import { useAuth } from '../../src/lib/auth-context';
import { sharedMobileStyles as styles } from '../../src/theme';

export default function OrdersScreen() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Array<{ id: string; status: string; totalCents: number }>>(
    [],
  );

  useEffect(() => {
    if (!user) return;
    getApiClient()
      .then((api) => api.get<typeof orders>('/orders/buyer'))
      .then(setOrders);
  }, [user]);

  if (!user) {
    return (
      <View style={[styles.screen, { padding: 20 }]}>
        <Text style={styles.subtitle}>Log in to view orders</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={{ padding: 12 }}
      data={orders}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Order {item.id.slice(0, 8)}</Text>
          <Text>{item.status}</Text>
          <Text>€{(item.totalCents / 100).toFixed(2)}</Text>
        </View>
      )}
    />
  );
}
