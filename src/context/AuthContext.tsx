import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from '@react-native-firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from '@react-native-firebase/firestore';
import {auth, firestore} from '../services/firebase';

export type UserProfile = {
  fullName: string;
  email: string;
  gender?: string;
};

type AuthContextValue = {
  user: User | null;
  userProfile: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signupWithEmail: (
    fullName: string,
    email: string,
    gender: string,
    password: string,
  ) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue>({
  user: null,
  userProfile: null,
  isAuthenticated: false,
  isLoading: true,
  loginWithEmail: async () => {},
  signupWithEmail: async () => {},
  logout: async () => {},
  refreshProfile: async () => {},
});

export function AuthProvider({children}: {children: React.ReactNode}) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadUserProfile = useCallback(async (currentUser: User) => {
    try {
      const snap = await getDoc(doc(firestore, 'users', currentUser.uid));
      if (snap.exists()) {
        const data = snap.data() as Partial<UserProfile> | undefined;
        setUserProfile({
          fullName: data?.fullName || currentUser.displayName || 'ShopQ User',
          email: data?.email || currentUser.email || '',
          gender: data?.gender || '',
        });
      } else {
        setUserProfile({
          fullName: currentUser.displayName || 'ShopQ User',
          email: currentUser.email || '',
          gender: '',
        });
      }
    } catch (err) {
      console.log('Error loading user profile:', err);
      setUserProfile({
        fullName: currentUser.displayName || 'ShopQ User',
        email: currentUser.email || '',
        gender: '',
      });
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, currentUser => {
      if (currentUser) {
        setUser(currentUser);
        setUserProfile(prev =>
          prev ?? {
            fullName: currentUser.displayName || 'ShopQ User',
            email: currentUser.email || '',
            gender: '',
          },
        );
        setIsLoading(false);
        // Load full Firestore profile in the background without blocking app startup
        loadUserProfile(currentUser);
      } else {
        setUser(null);
        setUserProfile(null);
        setIsLoading(false);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [loadUserProfile]);

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const signupWithEmail = useCallback(
    async (
      fullName: string,
      email: string,
      gender: string,
      password: string,
    ) => {
      const trimmedEmail = email.trim();
      const trimmedName = fullName.trim();
      const credential = await createUserWithEmailAndPassword(
        auth,
        trimmedEmail,
        password,
      );

      await setDoc(
        doc(firestore, 'users', credential.user.uid),
        {
          fullName: trimmedName,
          email: trimmedEmail,
          gender: gender || '',
          createdAt: serverTimestamp(),
        },
        {merge: true},
      );

      setUserProfile({
        fullName: trimmedName,
        email: trimmedEmail,
        gender: gender || '',
      });
    },
    [],
  );

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user) {
      await loadUserProfile(user);
    }
  }, [loadUserProfile, user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        isAuthenticated: Boolean(user),
        isLoading,
        loginWithEmail,
        signupWithEmail,
        logout,
        refreshProfile,
      }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
