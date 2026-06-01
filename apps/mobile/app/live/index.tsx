import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, Text } from 'react-native';
import { createApiClient } from '@plantstreet/shared';
import { sharedMobileStyles as styles } from '../src/theme';

export default function LiveListScreen() {
  const [shows, setShows] = useState<
    Array<{ id: string; title: string; status: string; seller: { shopName: string } }>
  >([]);

  useEffect(() => {
    createApiClient().get<typeof shows>('/live/shows').then(setShows);
  }, []);

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={{ padding: 12 }}
      data={shows}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <Link href={`/live/${item.id}`} asChild>
          <Pressable style={styles.card}>
            <Text style={styles.cardTitle}>{item.seller.shopName}</Text>
            <Text>{item.title}</Text>
            <Text style={item.status === 'live' ? styles.live : undefined}>
              {item.status === 'live' ? 'LIVE' : 'Upcoming'}
            </Text>
          </Pressable>
        </Link>
      )}
    />
  );
}
