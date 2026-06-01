import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { brandTheme, createApiClient } from '@plantstreet/shared';
import { useAuth } from '../src/lib/auth-context';
import { sharedMobileStyles as styles } from '../src/theme';

export default function HomeScreen() {
  const { user } = useAuth();
  const [shows, setShows] = useState<
    Array<{ id: string; title: string; status: string; seller: { shopName: string } }>
  >([]);

  useEffect(() => {
    createApiClient()
      .get<typeof shows>('/live/shows')
      .then(setShows)
      .catch(() => setShows([]));
  }, []);

  return (
    <ScrollView style={[styles.screen, { padding: 20 }]}>
      <Text style={styles.title}>Plantstreet</Text>
      <Text style={styles.subtitle}>Live shopping for Europe</Text>
      {user ? <Text style={{ color: styles.subtitle.color }}>Hi, {user.displayName}</Text> : null}
      {!user ? (
        <Link href="/login" style={{ marginVertical: 8 }}>
          <Text style={{ color: brandTheme.colors.primary, fontWeight: '600' }}>Log in</Text>
        </Link>
      ) : null}
      <View style={{ gap: 8, marginVertical: 16 }}>
        <Link href="/live" asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>Live shows</Text>
          </Pressable>
        </Link>
        <Link href="/shop" asChild>
          <Pressable style={[styles.button, styles.buttonSecondary]}>
            <Text style={styles.buttonTextSecondary}>Shop</Text>
          </Pressable>
        </Link>
        {user ? (
          <Link href="/orders" asChild>
            <Pressable style={{ padding: 8 }}>
              <Text>My orders</Text>
            </Pressable>
          </Link>
        ) : null}
      </View>
      <Text style={styles.section}>Live & upcoming</Text>
      {shows.map((show) => (
        <Link key={show.id} href={`/live/${show.id}`} asChild>
          <Pressable style={styles.card}>
            <Text style={styles.cardTitle}>{show.seller.shopName}</Text>
            <Text>{show.title}</Text>
            <Text style={show.status === 'live' ? styles.live : undefined}>
              {show.status === 'live' ? 'LIVE' : 'Scheduled'}
            </Text>
          </Pressable>
        </Link>
      ))}
    </ScrollView>
  );
}
