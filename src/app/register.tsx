import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { apiFetch } from "../lib/api";
import { useAuth } from "../lib/auth";
import { useToast } from "../lib/toast";
import * as ImagePicker from "expo-image-picker";

export default function RegisterScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"STUDENT" | "PARTNER">("STUDENT");
  const [nik, setNik] = useState("");
  const [ktpPhoto, setKtpPhoto] = useState<string | null>(null);
  const [campus, setCampus] = useState("");
  const [companyName, setCompanyName] = useState("");

  const router = useRouter();
  const { login } = useAuth();
  const { showToast } = useToast();

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.3,
      base64: true,
    });
    
    if (!result.canceled && result.assets[0]?.base64) {
      setKtpPhoto(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  const handleRegister = async () => {
    if (!name || !email || !password) {
      showToast("Nama, Email, dan Password wajib diisi!", "error");
      return;
    }

    try {
      const payload: any = { name, email, password, role, nik, ktpPhoto };
      if (role === "STUDENT") payload.campus = campus;
      if (role === "PARTNER") payload.companyName = companyName;

      const data = await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      login(data.token, data.user); 
      showToast("Pendaftaran berhasil!", "success");
      
      if (data.user.role === "PARTNER") {
        router.replace("/partner/Dashboard");
      } else {
        router.replace("/");
      }
    } catch (error: any) {
      showToast(`Gagal Mendaftar: ${error.message}`, "error");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Daftar Akun SkuyKerja</Text>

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
      <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Nama Anda" placeholderTextColor="#6B7280" />

      <Text style={styles.label}>Email</Text>
      <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="email@contoh.com" placeholderTextColor="#6B7280" keyboardType="email-address" autoCapitalize="none" />

      <Text style={styles.label}>Password (Min. 8 Karakter)</Text>
      <TextInput style={styles.input} value={password} onChangeText={setPassword} placeholder="********" placeholderTextColor="#6B7280" secureTextEntry />

      <Text style={styles.label}>NIK (Nomor Induk Kependudukan) *</Text>
      <TextInput style={styles.input} value={nik} onChangeText={setNik} placeholder="16 Digit NIK" placeholderTextColor="#6B7280" keyboardType="numeric" />

      <Text style={styles.label}>Foto KTP *</Text>
      <TouchableOpacity style={[styles.input, styles.uploadButton]} onPress={pickImage}>
        <Text style={{ color: ktpPhoto ? "#10B981" : "#6B7280", fontWeight: "bold" }}>
          {ktpPhoto ? "✅ Foto KTP Terpilih" : "📸 Upload Foto KTP"}
        </Text>
      </TouchableOpacity>

      {role === "STUDENT" && (
        <>
          <Text style={styles.label}>Asal Kampus</Text>
          <TextInput style={styles.input} value={campus} onChangeText={setCampus} placeholder="Misal: Universitas Uyelindo" placeholderTextColor="#6B7280" />
        </>
      )}

      {role === "PARTNER" && (
        <>
          <Text style={styles.label}>Nama Usaha / Perusahaan</Text>
          <TextInput style={styles.input} value={companyName} onChangeText={setCompanyName} placeholder="Misal: Kopi Senja" placeholderTextColor="#6B7280" />
        </>
      )}

      <TouchableOpacity style={styles.button} onPress={handleRegister}>
        <Text style={styles.buttonText}>Daftar Sekarang 🚀</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20 }}>
        <Text style={{ textAlign: "center", color: "#10B981", fontWeight: "bold" }}>Sudah punya akun? Masuk di sini</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#061A12", maxWidth: 600, width: "100%", alignSelf: "center", flexGrow: 1, justifyContent: "center" },
  title: { fontSize: 24, fontWeight: "900", color: "#FFFFFF", marginBottom: 20, textAlign: "center" },
  roleContainer: { flexDirection: "row", marginBottom: 20, gap: 10 },
  roleButton: { flex: 1, padding: 12, borderWidth: 1, borderColor: "#1F4434", backgroundColor: "#112C21", borderRadius: 8, alignItems: "center" },
  roleActive: { backgroundColor: "#10B981", borderColor: "#10B981" },
  roleText: { color: "#9CA3AF", fontWeight: "bold" },
  roleTextActive: { color: "#061A12" },
  label: { fontSize: 14, fontWeight: "bold", color: "#D1D5DB", marginBottom: 5 },
  input: { backgroundColor: "#0A1F16", borderWidth: 1, borderColor: "#1F4434", color: "#FFFFFF", padding: 14, borderRadius: 10, marginBottom: 15 },
  uploadButton: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#112C21' },
  button: { backgroundColor: "#10B981", padding: 16, borderRadius: 10, alignItems: "center", marginTop: 10 },
  buttonText: { color: "#061A12", fontWeight: "900", fontSize: 16 },
});