import { useCallback, useState } from "react";
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { apiFetch } from "../../lib/api";
import { useAuth } from "../../lib/auth";

export default function StudentDashboard() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { token, user } = useAuth();

  useFocusEffect(
    useCallback(() => {
      if (!token) {
        router.replace("/login");
        return;
      }
      
      apiFetch("/me/applications", {}, token)
        .then((data) => setApplications(data.items))
        .catch((err) => console.log(err))
        .finally(() => setLoading(false));
    }, [token])
  );

  const getStatusBadge = (status: string) => {
    if (status === "ACCEPTED") return { text: "DITERIMA ✅", color: "#10B981", bg: "#0A2A1B" };
    if (status === "REJECTED") return { text: "DITOLAK ❌", color: "#EF4444", bg: "#2A1215" };
    if (status === "WITHDRAWN") return { text: "DIBATALKAN", color: "#9CA3AF", bg: "#1F4434" };
    return { text: "MENUNGGU REVIEW ⏳", color: "#F59E0B", bg: "#2C1D0A" };
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 15 }}>
          <TouchableOpacity onPress={() => router.push("/")}>
            <Text style={{ color: "#10B981", fontWeight: "bold", fontSize: 18 }}>←</Text>
          </TouchableOpacity>
          <View>
            <Text style={styles.title}>Status Lamaran 📋</Text>
            <Text style={styles.subtitle}>Halo, {user?.name || "Mahasiswa"}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => router.push("/profile")} style={{ backgroundColor: "#112C21", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6, borderWidth: 1, borderColor: "#10B981" }}>
          <Text style={{ color: "#10B981", fontWeight: "bold", fontSize: 12 }}>👤 Profil</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#10B981" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={applications}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const badge = getStatusBadge(item.status);
            return (
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.jobTitle}>{item.job?.title || "Lowongan Dihapus"}</Text>
                  <Text style={{ fontSize: 20 }}>🪙</Text>
                </View>
                
                <Text style={styles.jobInfo}>
                  🏷️ {item.job?.category || "-"} • 📍 {item.job?.location || "-"}
                </Text>
                
                <View style={styles.cardFooter}>
                  <Text style={styles.payText}>
                    Rp {item.job?.payAmount?.toLocaleString("id-ID") || "0"}
                  </Text>
                  
                  <View style={[styles.badge, { backgroundColor: badge.bg, borderWidth: 1, borderColor: badge.color }]}>
                    <Text style={{ color: badge.color, fontWeight: "bold", fontSize: 12 }}>{badge.text}</Text>
                  </View>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Anda belum pernah melamar pekerjaan.</Text>
              <TouchableOpacity style={styles.backButton} onPress={() => router.replace("/")}>
                <Text style={styles.backButtonText}>Cari Lowongan Sekarang 💰</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#061A12", maxWidth: 600, width: "100%", alignSelf: "center" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 20, marginBottom: 20 },
  title: { fontSize: 24, fontWeight: "900", color: "#FFFFFF" },
  subtitle: { fontSize: 14, color: "#10B981", marginTop: 2 },
  
  card: { backgroundColor: "#112C21", padding: 16, borderRadius: 16, marginBottom: 12, borderLeftWidth: 6, borderLeftColor: "#10B981", borderRightWidth: 1, borderTopWidth: 1, borderBottomWidth: 1, borderColor: "#1F4434", elevation: 2 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 },
  jobTitle: { fontSize: 18, fontWeight: "900", color: "#FFFFFF", flex: 1 },
  jobInfo: { color: "#9CA3AF", fontSize: 14, marginBottom: 12 },
  
  cardFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderTopWidth: 1, borderTopColor: "#1F4434", paddingTop: 12 },
  payText: { color: "#10B981", fontWeight: "900", fontSize: 16 },
  badge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  
  emptyContainer: { alignItems: "center", marginTop: 50 },
  emptyText: { color: "#9CA3AF", fontStyle: "italic", marginBottom: 20 },
  backButton: { backgroundColor: "#10B981", paddingHorizontal: 20, paddingVertical: 12, borderRadius: 8 },
  backButtonText: { color: "#061A12", fontWeight: "bold" }
});