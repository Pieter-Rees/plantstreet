import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { brandTheme } from '@plantstreet/shared';
import { useAuth } from '../src/lib/auth-context';
import { sharedMobileStyles as styles } from '../src/theme';

export default function LoginScreen() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <View style={[styles.screen, { padding: 20 }]}>
      <Text style={styles.title}>Log in</Text>
      <TextInput
        style={{
          backgroundColor: brandTheme.colors.card,
          borderWidth: 1,
          borderColor: brandTheme.colors.border,
          borderRadius: brandTheme.radius.sm,
          padding: 12,
          marginBottom: 12,
        }}
        placeholder="Email"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={{
          backgroundColor: brandTheme.colors.card,
          borderWidth: 1,
          borderColor: brandTheme.colors.border,
          borderRadius: brandTheme.radius.sm,
          padding: 12,
          marginBottom: 12,
        }}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <Pressable
        style={styles.button}
        onPress={async () => {
          await login(email, password);
          router.replace('/');
        }}
      >
        <Text style={styles.buttonText}>Log in</Text>
      </Pressable>
    </View>
  );
}
