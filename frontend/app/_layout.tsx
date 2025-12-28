import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#4A90E2',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 20,
        },
      }}
    >
      <Stack.Screen 
        name="index" 
        options={{ title: '☀️ Mes Villes' }} 
      />
      <Stack.Screen 
        name="detail/[id]" 
        options={{ title: 'Détails Météo' }} 
      />
      <Stack.Screen 
        name="ajouter" 
        options={{ title: 'Ajouter une ville' }} 
      />
    </Stack>
  );
}