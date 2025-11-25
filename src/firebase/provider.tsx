'use client';

import React, { createContext, useContext, useMemo } from 'react';
import { FirebaseApp } from 'firebase/app';
import { Auth } from 'firebase/auth';
import { Firestore, doc, collection, query } from 'firebase/firestore';
import { Analytics } from 'firebase/analytics';

export type FirebaseContextValue = {
  app: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
  analytics: Analytics | null;
};

const FirebaseContext = createContext<FirebaseContextValue | undefined>(
  undefined
);

type FirebaseProviderProps = {
  children: React.ReactNode;
} & FirebaseContextValue;

export function FirebaseProvider({
  children,
  app,
  auth,
  firestore,
  analytics,
}: FirebaseProviderProps) {
  const value = useMemo(
    () => ({ app, auth, firestore, analytics }),
    [app, auth, firestore, analytics]
  );
  return (
    <FirebaseContext.Provider value={value}>
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase() {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
}

export function useFirebaseApp() {
  return useFirebase().app;
}

export function useAuth() {
  return useFirebase().auth;
}

export function useFirestore() {
  return useFirebase().firestore;
}

export function useAnalytics() {
  return useFirebase().analytics;
}

// Pass a factory function to useMemo to avoid re-creating the reference
// on every render.
export function useMemoFirebase<T>(
  factory: () => T,
  deps: React.DependencyList
) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(factory, deps);
}

// Helper hooks for refs
export function useDocRef(path: string) {
  const firestore = useFirestore();
  return useMemoFirebase(() => doc(firestore, path), [firestore, path]);
}

export function useCollectionRef(path: string) {
  const firestore = useFirestore();
  return useMemoFirebase(() => collection(firestore, path), [firestore, path]);
}

export function useQueryRef(path: string, ...queryConstraints: any[]) {
  const collectionRef = useCollectionRef(path);
  return useMemoFirebase(
    () => query(collectionRef, ...queryConstraints),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [collectionRef]
  );
}
