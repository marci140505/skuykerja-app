import { useEffect, useState, useCallback } from "react";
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
    if (status === "ACCEPTED") return { text: "DITERIMA ✅", color: "#059669", bg: "#D1FAE5" };
    if (status === "REJECTED") return { text: "DITOLAK ❌", color: "#DC2626", bg: "#FEE2E2" };
    if (status === "WITHDRAWN") return { text: "DIBATALKAN", color: "#6B7280", bg: "#F3F4F6" };
    return { text: "MENUNGGU REVIEW ⏳", color: "#D97706", bg: "#FEF3C7" };
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 15 }}>
          <TouchableOpacity onPress={() => router.push("/")}>
            <Text style={{ color: "#059669", fontWeight: "bold", fontSize: 18 }}>←</Text>
          </TouchableOpacity>
          <View>
            <Text style={styles.title}>Status Lamaran 📋</Text>
            <Text style={styles.subtitle}>Halo, {user?.name || "Mahasiswa"}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => router.push("/profile")} style={{ backgroundColor: "#E0E7FF", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 }}>
          <Text style={{ color: "#1E3A8A", fontWeight: "bold", fontSize: 12 }}>👤 Profil</Text>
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
                  
                  <View style={[styles.badge, { backgroundColor: badge.bg }]}>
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
  container: { flex: 1, padding: 20, backgroundColor: "#F0FDF4", maxWidth: 600, width: "100%", alignSelf: "center" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 20, marginBottom: 20 },
  title: { fontSize: 24, fontWeight: "900", color: "#064E3B" },
  subtitle: { fontSize: 14, color: "#047857", marginTop: 2 },
  
  card: { backgroundColor: "white", padding: 16, borderRadius: 16, marginBottom: 12, borderLeftWidth: 6, borderLeftColor: "#10B981", elevation: 2 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 },
  jobTitle: { fontSize: 18, fontWeight: "900", color: "#064E3B", flex: 1 },
  jobInfo: { color: "#6B7280", fontSize: 14, marginBottom: 12 },
  
  cardFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderTopWidth: 1, borderTopColor: "#F3F4F6", paddingTop: 12 },
  payText: { color: "#059669", fontWeight: "900", fontSize: 16 },
  badge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  
  emptyContainer: { alignItems: "center", marginTop: 50 },
  emptyText: { color: "#047857", fontStyle: "italic", marginBottom: 20 },
  backButton: { backgroundColor: "#10B981", paddingHorizontal: 20, paddingVertical: 12, borderRadius: 8 },
  backButtonText: { color: "white", fontWeight: "bold" }
});