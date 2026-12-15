import { useEffect, useState, useCallback } from "react";
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, Alert, Platform } from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { apiFetch } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { useToast } from "../../lib/toast";

export default function PartnerDashboard() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { token, user, logout } = useAuth();
  const { showToast } = useToast();

  useFocusEffect(
    useCallback(() => {
      if (!token) {
        router.replace("/login");
        return;
      }
      
      apiFetch("/partner/jobs", {}, token)
        .then((data) => setJobs(data.items))
        .catch((err) => console.log(err))
        .finally(() => setLoading(false));
    }, [token])
  );

  const getStatusColor = (status: string) => {
    if (status === "PUBLISHED") return "#10B981"; // Hijau
    if (status === "PENDING_REVIEW") return "#F59E0B"; // Emas
    if (status === "REJECTED") return "#EF4444"; // Merah
    return "#9CA3AF"; // Abu-abu (CLOSED)
  };

  // Fungsi untuk menutup lowongan
  const handleCloseJob = (jobId: string) => {
    const confirmClose = () => {
      apiFetch(`/partner/jobs/${jobId}/close`, { method: "PATCH" }, token!)
        .then((res) => {
          showToast("Lowongan berhasil ditutup.", "success");
          // Update status di layar tanpa menghapus dari list
          setJobs((prev) => 
            prev.map((j) => j.id === jobId ? { ...j, status: "CLOSED" } : j)
          );
        })
        .catch((err) => showToast(err.message || "Gagal menutup lowongan.", "error"));
    };

    if (Platform.OS === 'web') {
      if (window.confirm("Tutup lowongan ini? Mahasiswa tidak akan bisa melihat atau melamar lowongan ini lagi.")) {
        confirmClose();
      }
    } else {
      Alert.alert(
        "Tutup Lowongan",
        "Tutup lowongan ini? Mahasiswa tidak akan bisa melihat atau melamar lowongan ini lagi.",
        [
          { text: "Batal", style: "cancel" },
          { text: "Tutup", style: "destructive", onPress: confirmClose }
        ]
      );
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Dasbor Mitra 🏢</Text>
          <TouchableOpacity onPress={() => router.push("/profile")} style={{ marginTop: 5 }}>
            <Text style={{ color: "#10B981", fontSize: 12, textDecorationLine: "underline", fontWeight: "bold" }}>
              👤 {user?.name || "Mitra SkuyKerja"} (Edit Profil)
            </Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={() => { logout(); router.replace("/"); }} style={styles.logoutBtn}>
          <Text style={{ color: "#EF4444", fontWeight: "bold" }}>Logout</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={styles.createButton} 
        onPress={() => router.push("/partner/create")}
      >
        <Text style={styles.createButtonText}>➕ Buat Lowongan Baru 🤑</Text>
      </TouchableOpacity>

      {loading ? (
        <ActivityIndicator size="large" color="#10B981" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const isClosed = item.status === "CLOSED";
            return (
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.jobTitle}>{item.title}</Text>
                  <Text style={{ color: getStatusColor(item.status), fontSize: 12, fontWeight: "bold" }}>
                    {item.status}
                  </Text>
                </View>
                <Text style={styles.jobInfo}>{item.category} • {item.location}</Text>
                
                <View style={styles.cardFooter}>
                  <Text style={styles.pelamarText}>👥 {item.applicationCount} Pelamar</Text>
                  
                  <View style={{ flexDirection: "row", gap: 8 }}>
                    <TouchableOpacity 
                      style={styles.detailButton}
                      onPress={() => router.push(`/partner/applications/${item.id}`)}
                    >
                      <Text style={styles.detailButtonText}>Lihat</Text>
                    </TouchableOpacity>

                    {/* TOMBOL TUTUP LOWONGAN (Hanya muncul jika belum closed) */}
                    {!isClosed ? (
                      <TouchableOpacity 
                        style={styles.closeButton}
                        onPress={() => handleCloseJob(item.id)}
                      >
                        <Text style={styles.closeButtonText}>🛑 Tutup</Text>
                      </TouchableOpacity>
                    ) : (
                      <View style={styles.closedBadge}>
                        <Text style={styles.closedBadgeText}>Selesai</Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={<Text style={styles.emptyText}>Anda belum membuat lowongan. Yuk buat sekarang! 💰</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#061A12", maxWidth: 600, width: "100%", alignSelf: "center" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 20, marginBottom: 20 },
  title: { fontSize: 24, fontWeight: "900", color: "#FFFFFF" },
  logoutBtn: { backgroundColor: "#2A1215", paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: "#EF4444" },
  createButton: { backgroundColor: "#10B981", padding: 16, borderRadius: 12, alignItems: "center", marginBottom: 20, shadowColor: "#10B981", shadowOpacity: 0.2, shadowRadius: 8, elevation: 3 },
  createButtonText: { color: "#061A12", fontWeight: "900", fontSize: 16 },
  
  card: { backgroundColor: "#112C21", padding: 16, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: "#1F4434", borderLeftWidth: 6, borderLeftColor: "#10B981", elevation: 2 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  jobTitle: { fontSize: 18, fontWeight: "bold", color: "#FFFFFF", flex: 1 },
  jobInfo: { color: "#9CA3AF", fontSize: 14, marginBottom: 12 },
  
  cardFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderTopWidth: 1, borderTopColor: "#1F4434", paddingTop: 12 },
  pelamarText: { fontWeight: "bold", color: "#10B981" },
  
  detailButton: { backgroundColor: "#0A1F16", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: "#10B981" },
  detailButtonText: { color: "#10B981", fontWeight: "bold", fontSize: 12 },
  
  closeButton: { backgroundColor: "#2A1215", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: "#EF4444" },
  closeButtonText: { color: "#EF4444", fontWeight: "bold", fontSize: 12 },

  closedBadge: { backgroundColor: "#1F4434", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  closedBadgeText: { color: "#9CA3AF", fontWeight: "bold", fontSize: 12 },
  
  emptyText: { textAlign: "center", marginTop: 20, color: "#9CA3AF", fontStyle: "italic" }
});