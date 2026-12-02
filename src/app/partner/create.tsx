import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { apiFetch } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { useToast } from "../../lib/toast";

export default function CreateJobScreen() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [payAmount, setPayAmount] = useState("");
  const [requirements, setRequirements] = useState("");
  
  const router = useRouter();
  const { token } = useAuth();
  const { showToast } = useToast();

  const handleSubmit = async () => {
      if (!title || !description || !category || !location || !payAmount) {
        showToast("Harap isi semua kolom wajib. Coba lagi.", "error");
        return;
      }

    try {
      await apiFetch("/partner/jobs", {
        method: "POST",
        body: JSON.stringify({
          title,
          description,
          category,
          location,
          payAmount: parseInt(payAmount),
          payType: "FIXED",
          requirements
        }),
      }, token!);

        showToast("Lowongan berhasil dibuat dan menunggu review Admin! 🎉", "success");
      router.back();
    } catch (error: any) {
      showToast(error.message || "Gagal membuat lowongan. Coba lagi.", "error");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 20, marginTop: 20 }}>
        <Text style={{ color: "#059669", fontWeight: "bold" }}>← Kembali ke Dasbor</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Buat Lowongan Baru 📝</Text>
      <Text style={styles.subtitle}>Temukan mahasiswa berbakat untuk membantu usahamu.</Text>

      <View style={styles.formCard}>
        <Text style={styles.label}>Judul Pekerjaan *</Text>
        <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="Misal: Kru Acara Seminar" />

        <Text style={styles.label}>Deskripsi Pekerjaan *</Text>
        <TextInput style={[styles.input, { height: 80 }]} multiline value={description} onChangeText={setDescription} placeholder="Jelaskan tugasnya..." />

        <Text style={styles.label}>Kategori *</Text>
        <TextInput style={styles.input} value={category} onChangeText={setCategory} placeholder="Misal: Event, F&B, Admin" />

        <Text style={styles.label}>Lokasi *</Text>
        <TextInput style={styles.input} value={location} onChangeText={setLocation} placeholder="Misal: Kupang, Remote" />

        <Text style={styles.label}>Upah (Angka Saja) *</Text>
        <TextInput style={styles.input} value={payAmount} onChangeText={setPayAmount} placeholder="Misal: 150000" keyboardType="numeric" />

        <Text style={styles.label}>Persyaratan (Opsional)</Text>
        <TextInput style={[styles.input, { height: 80 }]} multiline value={requirements} onChangeText={setRequirements} placeholder="Misal: Ramah, bisa Canva..." />

        <TouchableOpacity style={styles.button} onPress={handleSubmit}>
          <Text style={styles.buttonText}>Kirim Lowongan 🚀</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#F0FDF4", maxWidth: 600, width: "100%", alignSelf: "center", flexGrow: 1 },
  title: { fontSize: 24, fontWeight: "900", color: "#064E3B", marginBottom: 5 },
  subtitle: { fontSize: 14, color: "#047857", marginBottom: 20 },
  formCard: { backgroundColor: "white", padding: 20, borderRadius: 16, shadowColor: "#10B981", shadowOpacity: 0.1, shadowRadius: 10, elevation: 4 },
  label: { fontSize: 14, fontWeight: "bold", color: "#064E3B", marginBottom: 5, marginTop: 10 },
  input: { borderWidth: 1, borderColor: "#D1FAE5", backgroundColor: "#F9FAFB", padding: 12, borderRadius: 8, marginBottom: 10 },
  button: { backgroundColor: "#10B981", padding: 16, borderRadius: 10, alignItems: "center", marginTop: 20, marginBottom: 20 },
  buttonText: { color: "white", fontWeight: "900", fontSize: 16 },
});