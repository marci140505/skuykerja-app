import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from "react-native";
import { useRouter } from "expo-router";
import { apiFetch } from "../lib/api";
import { useAuth } from "../lib/auth";

export default function RegisterScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"STUDENT" | "PARTNER">("STUDENT");
  
  // Kolom kondisional
  const [campus, setCampus] = useState("");
  const [companyName, setCompanyName] = useState("");

  const router = useRouter();
  const { login } = useAuth();

  const handleRegister = async () => {
    if (!name || !email || !password) {
      if (typeof window !== "undefined") window.alert("Nama, Email, dan Password wajib diisi!");
      return;
    }

    try {
      const payload: any = { name, email, password, role };
      if (role === "STUDENT") payload.campus = campus;
      if (role === "PARTNER") payload.companyName = companyName;

      const data = await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      login(data.token, data.user); // Otomatis login setelah daftar
      
      if (typeof window !== "undefined") window.alert("Pendaftaran berhasil!");
      
      if (data.user.role === "PARTNER") {
        router.replace("/partner/Dashboard");
      } else {
        router.replace("/");
      }
    } catch (error: any) {
      if (typeof window !== "undefined") window.alert(`Gagal Mendaftar: ${error.message}`);
      else Alert.alert("Gagal Mendaftar", error.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Daftar Akun SkuyKerja</Text>

      {/* Pilihan Role */}
      <View style={styles.roleContainer}>
        <TouchableOpacity 
          style={[styles.roleButton, role === "STUDENT" && styles.roleActive]}
          onPress={() => setRole("STUDENT")}
        >
          <Text style={[styles.roleText, role === "STUDENT" && styles.roleTextActive]}>Mahasiswa</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.roleButton, role === "PARTNER" && styles.roleActive]}
          onPress={() => setRole("PARTNER")}
        >
          <Text style={[styles.roleText, role === "PARTNER" && styles.roleTextActive]}>Mitra Usaha</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Nama Lengkap</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Nama Anda" />

      <Text style={styles.label}>Email</Text>
      <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="email@contoh.com" keyboardType="email-address" autoCapitalize="none" />

      <Text style={styles.label}>Password (Min. 8 Karakter)</Text>
      <TextInput style={styles.input} value={password} onChangeText={setPassword} placeholder="********" secureTextEntry />

      {/* Kondisional: Jika Mahasiswa */}
      {role === "STUDENT" && (
        <>
          <Text style={styles.label}>Asal Kampus</Text>
          <TextInput style={styles.input} value={campus} onChangeText={setCampus} placeholder="Misal: Universitas Uyelindo" />
        </>
      )}

      {/* Kondisional: Jika Mitra */}
      {role === "PARTNER" && (
        <>
          <Text style={styles.label}>Nama Usaha / Perusahaan</Text>
          <TextInput style={styles.input} value={companyName} onChangeText={setCompanyName} placeholder="Misal: Kopi Senja" />
        </>
      )}

      <TouchableOpacity style={styles.button} onPress={handleRegister}>
        <Text style={styles.buttonText}>Daftar Sekarang</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20 }}>
        <Text style={{ textAlign: "center", color: "#1E3A8A", fontWeight: "bold" }}>Sudah punya akun? Masuk di sini</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#fff", maxWidth: 600, width: "100%", alignSelf: "center", flexGrow: 1, justifyContent: "center" },
  title: { fontSize: 24, fontWeight: "bold", color: "#1E3A8A", marginBottom: 20, textAlign: "center" },
  roleContainer: { flexDirection: "row", marginBottom: 20, gap: 10 },
  roleButton: { flex: 1, padding: 12, borderWidth: 1, borderColor: "#ccc", borderRadius: 8, alignItems: "center" },
  roleActive: { backgroundColor: "#E0E7FF", borderColor: "#1E3A8A" },
  roleText: { color: "#666", fontWeight: "bold" },
  roleTextActive: { color: "#1E3A8A" },
  label: { fontSize: 14, fontWeight: "bold", color: "#333", marginBottom: 5 },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 12, borderRadius: 8, marginBottom: 15 },
  button: { backgroundColor: "#1E3A8A", padding: 15, borderRadius: 8, alignItems: "center", marginTop: 10 },
  buttonText: { color: "white", fontWeight: "bold", fontSize: 16 },
});