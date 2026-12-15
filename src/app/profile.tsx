import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../lib/auth";
import { apiFetch } from "../lib/api";
import { useToast } from "../lib/toast";

export default function ProfileScreen() {
  const { user, token, logout, updateUser } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [campus, setCampus] = useState(user?.campus || "");
  const [companyName, setCompanyName] = useState(user?.companyName || "");
  const [saving, setSaving] = useState(false);

  if (!user) {
    router.replace("/login");
    return null;
  }

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload: any = { name, phone };
      if (user.role === "STUDENT") payload.campus = campus;
      if (user.role === "PARTNER") payload.companyName = companyName;

      const updatedData = await apiFetch("/auth/me", {
        method: "PATCH",
        body: JSON.stringify(payload),
      }, token!);

      updateUser(updatedData);
      showToast("Profil berhasil diperbarui! 🤑", "success");
    } catch (error: any) {
      showToast(error.message || "Gagal memperbarui profil. Coba lagi.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 20, marginTop: 20 }}>
        <Text style={{ color: "#10B981", fontWeight: "bold" }}>← Kembali</Text>
      </TouchableOpacity>

      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{name.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.roleText}>
          {user.role === "STUDENT" ? "Mahasiswa 🎓" : user.role === "PARTNER" ? "Mitra Usaha 🏢" : "Admin 👑"}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Email (Tidak dapat diubah)</Text>
        <TextInput style={[styles.input, styles.disabledInput]} value={user.email} editable={false} />

        <Text style={styles.label}>Nama Lengkap</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholderTextColor="#6B7280" />

        <Text style={styles.label}>Nomor HP / WhatsApp</Text>
        <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="0812..." placeholderTextColor="#6B7280" />

        {user.role === "STUDENT" && (
          <>
            <Text style={styles.label}>Asal Kampus</Text>
            <TextInput style={styles.input} value={campus} onChangeText={setCampus} placeholder="Nama Universitas" placeholderTextColor="#6B7280" />
          </>
        )}

        {user.role === "PARTNER" && (
          <>
            <Text style={styles.label}>Nama Usaha / Perusahaan</Text>
            <TextInput style={styles.input} value={companyName} onChangeText={setCompanyName} placeholder="Nama Usaha" placeholderTextColor="#6B7280" />
          </>
        )}

        <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={saving}>
          <Text style={styles.saveButtonText}>{saving ? "Menyimpan..." : "Simpan Perubahan 💾"}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={() => { logout(); router.replace("/"); }}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#061A12", maxWidth: 600, width: "100%", alignSelf: "center", flexGrow: 1 },
  header: { alignItems: "center", marginBottom: 20 },
  avatar: { width: 90, height: 90, borderRadius: 45, backgroundColor: "#10B981", justifyContent: "center", alignItems: "center", marginBottom: 10, shadowColor: "#10B981", shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  avatarText: { color: "#061A12", fontSize: 36, fontWeight: "900" },
  roleText: { color: "#10B981", fontSize: 16, fontWeight: "bold", textTransform: "uppercase" },
  
  card: { backgroundColor: "#112C21", padding: 20, borderRadius: 16, borderWidth: 1, borderColor: "#1F4434" },
  label: { fontSize: 14, fontWeight: "bold", color: "#D1D5DB", marginBottom: 5, marginTop: 15 },
  input: { backgroundColor: "#0A1F16", borderWidth: 1, borderColor: "#1F4434", color: "#FFFFFF", padding: 14, borderRadius: 10 },
  disabledInput: { backgroundColor: "#1F4434", color: "#9CA3AF" },
  
  saveButton: { backgroundColor: "#10B981", padding: 16, borderRadius: 10, alignItems: "center", marginTop: 25 },
  saveButtonText: { color: "#061A12", fontWeight: "900", fontSize: 16 },
  
  logoutButton: { backgroundColor: "#2A1215", padding: 15, borderRadius: 10, alignItems: "center", marginTop: 20, marginBottom: 40, borderWidth: 1, borderColor: "#EF4444" },
  logoutText: { color: "#EF4444", fontWeight: "bold", fontSize: 16 }
});