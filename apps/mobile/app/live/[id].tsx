import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { createApiClient } from '@plantstreet/shared';
import { getApiClient } from '../../src/lib/api';
import { useAuth } from '../../src/lib/auth-context';

type LiveShow = {
  title: string;
  pinnedProducts: Array<{ listing: { id: string; title: string; priceCents: number } }>;
};

export default function LiveRoomScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [show, setShow] = useState<LiveShow | null>(null);
  const [messages, setMessages] = useState<Array<{ body: string; user: { displayName: string } }>>(
    [],
  );
  const [chatInput, setChatInput] = useState('');

  useEffect(() => {
    createApiClient()
      .get<LiveShow>(`/live/shows/${id}`)
      .then(setShow)
      .catch(() => setShow(null));
  }, [id]);

  const buyNow = async (listingId: string) => {
    if (!user) {
      Alert.alert('Log in required');
      return;
    }
    const api = await getApiClient();
    const result = await api.post<{ clientSecret: string; orderId: string }>('/checkout', {
      listingId,
      quantity: 1,
      liveShowId: id,
      shippingMethod: 'local_pickup',
    });
    Alert.alert('Checkout started', `Order ${result.orderId} — complete payment on web for now.`);
  };

  if (!show) {
    return <Text style={styles.loading}>Loading...</Text>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{show.title}</Text>
      <Text style={styles.section}>Pinned products</Text>
      {show.pinnedProducts.map((p) => (
        <View key={p.listing.id} style={styles.product}>
          <Text>{p.listing.title}</Text>
          <Text>€{(p.listing.priceCents / 100).toFixed(2)}</Text>
          <Pressable style={styles.buyButton} onPress={() => buyNow(p.listing.id)}>
            <Text style={styles.buyText}>Buy now</Text>
          </Pressable>
        </View>
      ))}
      <Text style={styles.section}>Chat</Text>
      <FlatList
        style={styles.chat}
        data={messages}
        keyExtractor={(_, i) => String(i)}
        renderItem={({ item }) => (
          <Text style={styles.chatLine}>
            <Text style={styles.chatName}>{item.user.displayName}: </Text>
            {item.body}
          </Text>
        )}
      />
      {user ? (
        <View style={styles.chatRow}>
          <TextInput
            style={styles.chatInput}
            value={chatInput}
            onChangeText={setChatInput}
            placeholder="Message..."
          />
          <Pressable
            onPress={() => {
              if (!chatInput.trim()) return;
              setMessages((m) => [
                ...m,
                { body: chatInput, user: { displayName: user.displayName } },
              ]);
              setChatInput('');
            }}
          >
            <Text>Send</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f7f4ef' },
  loading: { padding: 20 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 12 },
  section: { fontWeight: '600', marginTop: 16, marginBottom: 8 },
  product: { backgroundColor: 'white', padding: 12, borderRadius: 8, marginBottom: 8 },
  buyButton: {
    backgroundColor: '#1a5c42',
    padding: 8,
    borderRadius: 8,
    marginTop: 8,
    alignItems: 'center',
  },
  buyText: { color: 'white', fontWeight: '600' },
  chat: { maxHeight: 160, backgroundColor: 'white', borderRadius: 8, padding: 8 },
  chatLine: { marginBottom: 4 },
  chatName: { fontWeight: '600' },
  chatRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  chatInput: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: '#e5e0d8',
  },
});
