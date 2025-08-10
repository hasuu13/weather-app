// app/_layout.tsx

import { Stack } from 'expo-router';
import CityProvider from './context/CityContext'; // ✅ Correct default import
import UnitProvider from './context/UnitContext'; // ✅ Correct default import

export default function RootLayout() {
  return (
    <UnitProvider>
      <CityProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack>
      </CityProvider>
    </UnitProvider>
  );
}
