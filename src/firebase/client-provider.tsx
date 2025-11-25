'use client';

import { useState, useEffect } from 'react';
import { FirebaseApp } from 'firebase/app';
import { Auth } from 'firebase/auth';
import { Firestore } from 'firebase/firestore';
import { Analytics } from 'firebase/analytics';

import { initializeFirebase } from '.';
import { FirebaseProvider } from './provider';

// Wrap the FirebaseProvider with this component to ensure that
// Firebase is only initialized on the client side.
export function FirebaseClientProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [firebase, setFirebase] = useState<{
    app: FirebaseApp;
    auth: Auth;
    firestore: Firestore;
    analytics: Analytics | null;
  } | null>(null);

  useEffect(() => {
    const fb = initializeFirebase();
    setFirebase(fb);
  }, []);

  if (!firebase) {
    // You can show a loading state here if you want.
    return null;
  }

  return (
    <FirebaseProvider
      app={firebase.app}
      auth={firebase.auth}
      firestore={firebase.firestore}
      analytics={firebase.analytics}
    >
      {children}
    </FirebaseProvider>
  );
}
