import { useEffect, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { createApiClient } from '@plantstreet/shared';
import { sharedMobileStyles as styles } from '../src/theme';

export default function ShopScreen() {
  const [items, setItems] = useState<Array<{ id: string; title: string; priceCents: number }>>([]);

  useEffect(() => {
    createApiClient()
      .get<{ items: typeof items }>('/catalog/listings')
      .then((data) => setItems(data.items));
  }, []);

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={{ padding: 12 }}
      data={items}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text>€{(item.priceCents / 100).toFixed(2)}</Text>
        </View>
      )}
    />
  );
}
