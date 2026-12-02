import { useEffect, useState, useCallback } from "react";
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { apiFetch } from "../../lib/api";
import { useAuth } from "../../lib/auth";

export default function PartnerDashboard() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { token, user, logout } = useAuth();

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
    if (status === "REJECTED") return "#DC2626"; // Merah
    return "#6B7280";
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Dasbor Mitra 🏢</Text>
          <TouchableOpacity onPress={() => router.push("/profile")} style={{ marginTop: 5 }}>
            <Text style={{ color: "#059669", fontSize: 12, textDecorationLine: "underline", fontWeight: "bold" }}>
              👤 {user?.name || "Mitra SkuyKerja"} (Edit Profil)
            </Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={() => { logout(); router.replace("/"); }} style={styles.logoutBtn}>
          <Text style={{ color: "#DC2626", fontWeight: "bold" }}>Logout</Text>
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
          renderItem={({ item }) => (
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
                <TouchableOpacity 
                  style={styles.detailButton}
                  onPress={() => router.push(`/partner/applications/${item.id}`)}
                >
                  <Text style={styles.detailButtonText}>Lihat Pelamar</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>Anda belum membuat lowongan. Yuk buat sekarang! 💰</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#F0FDF4", maxWidth: 600, width: "100%", alignSelf: "center" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 20, marginBottom: 20 },
  title: { fontSize: 24, fontWeight: "900", color: "#064E3B" },
  logoutBtn: { backgroundColor: "#FEE2E2", paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
  createButton: { backgroundColor: "#10B981", padding: 16, borderRadius: 12, alignItems: "center", marginBottom: 20, shadowColor: "#10B981", shadowOpacity: 0.2, shadowRadius: 8, elevation: 3 },
  createButtonText: { color: "white", fontWeight: "900", fontSize: 16 },
  card: { backgroundColor: "white", padding: 16, borderRadius: 16, marginBottom: 12, borderLeftWidth: 6, borderLeftColor: "#10B981", elevation: 2 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  jobTitle: { fontSize: 18, fontWeight: "bold", color: "#064E3B", flex: 1 },
  jobInfo: { color: "#6B7280", fontSize: 14, marginBottom: 12 },
  cardFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderTopWidth: 1, borderTopColor: "#F3F4F6", paddingTop: 12 },
  pelamarText: { fontWeight: "bold", color: "#047857" },
  detailButton: { backgroundColor: "#ECFDF5", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  detailButtonText: { color: "#059669", fontWeight: "bold", fontSize: 12 },
  emptyText: { textAlign: "center", marginTop: 20, color: "#047857", fontStyle: "italic" }
});