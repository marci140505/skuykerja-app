import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { apiFetch } from "../lib/api";
import { useAuth } from "../lib/auth";
import { useToast } from "../lib/toast";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();
  const { login } = useAuth();
  const { showToast } = useToast();

  const handleLogin = async () => {
    try {
      const data = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      
      login(data.token, data.user);
      showToast(`Berhasil masuk. Selamat datang, ${data.user.name}!`, "success");

      if (data.user.role === "PARTNER") {
        router.replace("/partner/Dashboard");
      } else if (data.user.role === "ADMIN") {
        router.replace("/admin/Dashboard");
      } else {
        router.replace("/"); 
      }
    } catch (error: any) {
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
          placeholder="admin@skuykerja.id"
          placeholderTextColor="#6B7280"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        
        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="********"
          placeholderTextColor="#6B7280"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Masuk 💰</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity onPress={() => router.replace("/register")} style={{ marginTop: 20 }}>
        <Text style={styles.linkText}>Belum punya akun? Daftar di sini</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.replace("/")} style={{ marginTop: 15 }}>
        <Text style={styles.backText}>Kembali ke Beranda</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20, backgroundColor: "#061A12", maxWidth: 600, width: "100%", alignSelf: "center" },
  logo: { fontSize: 70, textAlign: "center", marginBottom: 10 },
  title: { fontSize: 28, fontWeight: "900", color: "#FFFFFF", textAlign: "center" },
  subtitle: { fontSize: 14, color: "#10B981", textAlign: "center", marginBottom: 30, fontWeight: "bold" },
  formCard: { backgroundColor: "#112C21", padding: 20, borderRadius: 20, borderWidth: 1, borderColor: "#1F4434", shadowColor: "#10B981", shadowOpacity: 0.1, shadowRadius: 15, elevation: 5 },
  label: { fontSize: 14, fontWeight: "bold", color: "#D1D5DB", marginBottom: 8 },
  input: { backgroundColor: "#0A1F16", borderWidth: 1, borderColor: "#1F4434", color: "#FFFFFF", padding: 15, borderRadius: 12, marginBottom: 15 },
  button: { backgroundColor: "#10B981", padding: 16, borderRadius: 12, alignItems: "center", marginTop: 10 },
  buttonText: { color: "#061A12", fontWeight: "900", fontSize: 16 },
  linkText: { textAlign: "center", color: "#10B981", fontWeight: "bold" },
  backText: { textAlign: "center", color: "#6B7280", fontWeight: "bold" },
});