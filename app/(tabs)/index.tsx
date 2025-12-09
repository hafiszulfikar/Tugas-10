import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

// --- IMPORT DEPENDENCIES ---
// Pastikan sudah install: npx expo install firebase @react-native-async-storage/async-storage
import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import {
  collection,
  getDocs,
  getFirestore
} from 'firebase/firestore';

// --- KONFIGURASI FIREBASE ---
// ⚠️ GANTI DENGAN CONFIG ASLI ANDA DARI FIREBASE CONSOLE
const firebaseConfig = {
  apiKey: "AIzaSyBLg_FviWbjA_ju4LSY-DQCjerRMfMLjKg",
  authDomain: "pbp-56680.firebaseapp.com",
  projectId: "pbp-56680",
  storageBucket: "pbp-56680.firebasestorage.app",
  messagingSenderId: "213464650970",
  appId: "1:213464650970:web:c693a4b561aee334abc1e3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export default function HomeScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    checkLocalSession();
  }, []);

  const checkLocalSession = async () => {
    try {
      const userSession = await AsyncStorage.getItem('user_session');
      if (userSession) {
        setUser(JSON.parse(userSession));
        fetchStudents();
      }
    } catch (e) {
      console.log('Error session:', e);
    } finally {
      setAppReady(true);
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      alert("Isi email & password!");
      return;
    }

    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const userData = {
        email: userCredential.user.email,
        uid: userCredential.user.uid
      };

      setUser(userData);
      await AsyncStorage.setItem('user_session', JSON.stringify(userData));
      fetchStudents();

    } catch (error) {
      alert("Login Gagal: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      await AsyncStorage.removeItem('user_session');
      setUser(null);
      setStudents([]);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, "mahasiswa"));
      const list = [];
      querySnapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });
      setStudents(list);
    } catch (error) {
      console.error(error);
      alert("Gagal ambil data.");
    } finally {
      setLoading(false);
    }
  };

  if (!appReady) {
    return (
      <View style={{flex:1, justifyContent:'center', alignItems:'center'}}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* ScrollView agar bisa discroll di Web jika layar pendek */}
      <View style={styles.webContainer}> 
        {user ? (
          <View style={styles.content}>
            <View style={styles.header}>
              <Text style={styles.welcomeText}>Halo, {user.email}</Text>
              <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
                <Text style={styles.logoutText}>Logout</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>Data Mahasiswa</Text>
            
            <TouchableOpacity onPress={fetchStudents} style={styles.refreshBtn}>
              <Text style={styles.btnText}>Refresh Data</Text>
            </TouchableOpacity>

            {loading ? (
              <ActivityIndicator size="large" color="#007AFF" />
            ) : (
              <FlatList
                data={students}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <View style={styles.card}>
                    <Text style={styles.cardTitle}>{item.nama}</Text>
                    <Text>NIM: {item.nim}</Text>
                    <Text>Jurusan: {item.jurusan}</Text>
                  </View>
                )}
                ListEmptyComponent={<Text style={styles.emptyText}>Data kosong.</Text>}
                style={{flex: 1}}
              />
            )}
          </View>
        ) : (
          <View style={styles.loginContainer}>
            <Text style={styles.title}>Sistem Akademik</Text>
            <TextInput
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              style={styles.input}
              autoCapitalize="none"
            />
            <TextInput
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              style={styles.input}
              secureTextEntry
            />
            <TouchableOpacity onPress={handleLogin} style={styles.loginBtn}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Login</Text>}
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F2F5',
    alignItems: 'center', 
    justifyContent: 'center',
  },
  webContainer: {
    width: '100%',
    maxWidth: 600, 
    height: '100%',
    backgroundColor: '#fff',
    padding: 10,
  },
  loginContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  content: {
    flex: 1,
    padding: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  input: {
    backgroundColor: '#F9FAFB',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  loginBtn: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnText: { color: 'white', fontWeight: 'bold' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 10,
  },
  welcomeText: { fontSize: 14, fontWeight: 'bold', color: '#333' },
  logoutBtn: { backgroundColor: '#FF3B30', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6 },
  logoutText: { color: 'white', fontSize: 12, fontWeight: '600' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: '#111' },
  refreshBtn: {
    backgroundColor: '#34C759',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  card: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#eee',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  cardTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 5, color: '#333' },
  emptyText: { textAlign: 'center', marginTop: 20, color: '#999' }
});