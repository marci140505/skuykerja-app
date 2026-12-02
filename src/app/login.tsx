import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";
import { apiFetch } from "../lib/api";
import { useAuth } from "../lib/auth";
import { useToast } from "../lib/toast";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();
  const { showToast } = useToast();
  const { login } = useAuth();

  const handleLogin = async () => {
    try {
      const data = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      
      login(data.token, data.user);
      
      // Hapus window.alert, ganti jadi ini:
      showToast(`Berhasil masuk. Selamat datang, ${data.user.name}!`, "success");

      if (data.user.role === "PARTNER") {
        router.replace("/partner/Dashboard");
      } else if (data.user.role === "ADMIN") {
        router.replace("/admin/Dashboard");
      } else {
        router.replace("/"); 
      }
    } catch (error: any) {
      // Hapus window.alert, ganti jadi ini:
      showToast(error.message || "Email atau password salah. Coba lagi.", "error");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>🤑</Text>
      <Text style={styles.title}>Masuk SkuyKerja</Text>
      <Text style={styles.subtitle}>Cari cuan tambahanmu di sini!</Text>
      
      <View style={styles.formCard}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="mahasiswa@skuykerja.id"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        
        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="********"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Masuk 💰</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity onPress={() => router.replace("/register")} style={{ marginTop: 20 }}>
        <Text style={{ textAlign: "center", color: "#059669", fontWeight: "bold" }}>Belum punya akun? Daftar di sini</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 15 }}>
        <Text style={{ textAlign: "center", color: "gray", fontWeight: "bold" }}>Kembali ke Beranda</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20, backgroundColor: "#F0FDF4", maxWidth: 600, width: "100%", alignSelf: "center" },
  logo: { fontSize: 60, textAlign: "center", marginBottom: 10 },
  title: { fontSize: 28, fontWeight: "900", color: "#064E3B", textAlign: "center" },
  subtitle: { fontSize: 14, color: "#047857", textAlign: "center", marginBottom: 30 },
  formCard: { backgroundColor: "white", padding: 20, borderRadius: 16, shadowColor: "#10B981", shadowOpacity: 0.1, shadowRadius: 10, elevation: 4 },
  label: { fontSize: 14, fontWeight: "bold", color: "#064E3B", marginBottom: 5 },
  input: { borderWidth: 1, borderColor: "#D1FAE5", backgroundColor: "#F9FAFB", padding: 14, borderRadius: 10, marginBottom: 15 },
  button: { backgroundColor: "#10B981", padding: 16, borderRadius: 10, alignItems: "center", marginTop: 10 },
  buttonText: { color: "white", fontWeight: "900", fontSize: 16 },
});