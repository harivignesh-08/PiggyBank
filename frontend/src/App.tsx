import React from 'react';
import { AppShell } from './components/AppShell';
import { PiggyBankProvider, usePiggyBank } from './context/PiggyBankContext';
import { AuthScreen } from './screens/AuthScreen';
import { ProfileScreen } from './screens/ProfileScreen';

const PiggyBankAppContent: React.FC = () => {
  const { isAuthenticated } = usePiggyBank();

  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  return (
    <AppShell>
      <ProfileScreen />
    </AppShell>
  );
};

export function App() {
  return (
    <PiggyBankProvider>
      <PiggyBankAppContent />
    </PiggyBankProvider>
  );
}

export default App;
