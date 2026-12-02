import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator, ScrollView, TouchableOpacity, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { apiFetch } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { useToast } from "../../lib/toast";

export default function JobDetailScreen() {
  const { id } = useLocalSearchParams();
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();
  const router = useRouter();
  const { token } = useAuth();

  useEffect(() => {
    apiFetch(`/jobs/${id}`)
      .then((data) => setJob(data))
      .catch((err) => {
        showToast(err.message || "Gagal memuat detail lowongan.", "error");
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleApply = async () => {
    if (!token) {
      showToast("Silakan login terlebih dahulu untuk melamar.", "error");
      router.push("/login");
      return;
    }

    try {
      await apiFetch(`/jobs/${id}/applications`, {
        method: "POST",
        body: JSON.stringify({ message: "Saya tertarik dengan lowongan ini." }),
      }, token);

      showToast("Lamaran berhasil dikirim! Semoga beruntung! 🍀", "success");
      
      router.back();
    } catch (error: any) {
      showToast(error.message || "Gagal mengirim lamaran. Coba lagi.", "error");
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#10B981" />
        <Text style={{ marginTop: 10, color: "#064E3B", fontWeight: "bold" }}>Memuat detail lowongan... ⏳</Text>
      </View>
    );
  }
  
  if (!job) {
    return (
      <View style={styles.center}>
        <Text style={{ fontSize: 16, color: "#DC2626", fontWeight: "bold" }}>Lowongan tidak ditemukan atau sudah ditutup.</Text>
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20 }}>
          <Text style={{ color: "#059669", fontWeight: "bold" }}>← Kembali</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 20, marginTop: 20 }}>
        <Text style={{ color: "#059669", fontWeight: "bold" }}>← Kembali</Text>
      </TouchableOpacity>

      <View style={styles.mainCard}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>{job.title ? job.title : "Tanpa Judul"}</Text>
          <Text style={{ fontSize: 28 }}>🤑</Text>
        </View>
        
        <Text style={styles.company}>🏢 {job.partnerName ? job.partnerName : "Mitra SkuyKerja"}</Text>
        
        <View style={styles.badgeContainer}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>🏷️ {job.category ? job.category : "Umum"}</Text>
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>📍 {job.location ? job.location : "Remote"}</Text>
          </View>
          {job.isRemote === true ? (
            <View style={[styles.badge, { backgroundColor: "#FEF3C7" }]}>
              <Text style={[styles.badgeText, { color: "#D97706" }]}>🌐 Remote</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.payBox}>
          <Text style={styles.payLabel}>Estimasi Upah</Text>
          <Text style={styles.salary}>
            Rp {job.payAmount ? job.payAmount.toLocaleString("id-ID") : "0"} 
            <Text style={{fontSize: 14, color: "#047857"}}> / {job.payType ? job.payType : "FIXED"}</Text>
          </Text>
        </View>
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>📝 Deskripsi Pekerjaan</Text>
        <Text style={styles.text}>{job.description ? job.description : "-"}</Text>
      </View>

      {job.requirements ? (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>📋 Persyaratan</Text>
          <Text style={styles.text}>{job.requirements}</Text>
        </View>
      ) : null}

      <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
        <Text style={styles.applyButtonText}>Lamar Sekarang & Raih Cuan 💰</Text>
      </TouchableOpacity>
      
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#F0FDF4", maxWidth: 600, width: "100%", alignSelf: "center", flexGrow: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F0FDF4" },
  
  mainCard: { backgroundColor: "white", padding: 20, borderRadius: 16, marginBottom: 16, borderTopWidth: 8, borderTopColor: "#10B981", elevation: 3, shadowColor: "#10B981", shadowOpacity: 0.1, shadowRadius: 8 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  title: { fontSize: 24, fontWeight: "900", color: "#064E3B", flex: 1 },
  company: { fontSize: 16, color: "#047857", marginTop: 8, fontWeight: "bold" },
  
  badgeContainer: { flexDirection: "row", marginVertical: 15, flexWrap: "wrap", gap: 8 },
  badge: { backgroundColor: "#ECFDF5", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: "#D1FAE5" },
  badgeText: { color: "#059669", fontSize: 12, fontWeight: "bold" },
  
  payBox: { backgroundColor: "#F0FDF4", padding: 15, borderRadius: 12, borderWidth: 1, borderColor: "#10B981", marginTop: 5 },
  payLabel: { fontSize: 12, color: "#047857", fontWeight: "bold", textTransform: "uppercase" },
  salary: { fontSize: 24, fontWeight: "900", color: "#10B981", marginTop: 4 },
  
  sectionCard: { backgroundColor: "white", padding: 20, borderRadius: 16, marginBottom: 16, elevation: 2 },
  sectionTitle: { fontSize: 18, fontWeight: "900", marginBottom: 12, color: "#064E3B" },
  text: { fontSize: 15, lineHeight: 24, color: "#4B5563" },
  
  applyButton: { backgroundColor: "#10B981", padding: 18, borderRadius: 12, alignItems: "center", marginTop: 10, shadowColor: "#10B981", shadowOpacity: 0.4, shadowRadius: 8, elevation: 4 },
  applyButtonText: { color: "white", fontWeight: "900", fontSize: 18 },
});