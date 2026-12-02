import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { apiFetch } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { useToast } from "../../lib/toast";

export default function AdminDashboard() {
  const [pendingJobs, setPendingJobs] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { token, logout } = useAuth();
  const { showToast } = useToast();

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const jobsRes = await apiFetch("/admin/jobs?status=PENDING_REVIEW", {}, token!);
      const actRes = await apiFetch("/admin/activities", {}, token!);
      const usersRes = await apiFetch("/admin/users", {}, token!);
      
      setPendingJobs(jobsRes.items);
      setActivities(actRes.items);
      setUsers(usersRes.items);
    } catch (err: any) {
      console.log("Error fetching admin data:", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleVerify = async (jobId: string, status: "PUBLISHED" | "REJECTED") => {
    try {
      await apiFetch(`/admin/jobs/${jobId}/verify`, {
        method: "PATCH",
        body: JSON.stringify({ 
          status,
          rejectionReason: status === "REJECTED" ? "Tidak memenuhi syarat" : undefined 
        }),
      }, token!);
      
      showToast(`Lowongan berhasil di-${status === "PUBLISHED" ? "Setujui" : "Tolak"}.`, "success");
      fetchAdminData();
    } catch (error: any) {
      showToast(error.message || "Gagal memperbarui status lowongan. Coba lagi.", "error");
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#10B981" />
        <Text style={{ marginTop: 10, color: "#064E3B", fontWeight: "bold" }}>Memuat data Admin... ⏳</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Header Admin */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Dasbor Admin 👑</Text>
          <TouchableOpacity onPress={() => router.push("/profile")} style={{ marginTop: 5 }}>
            <Text style={{ color: "#059669", fontSize: 12, textDecorationLine: "underline", fontWeight: "bold" }}>
              👤 Edit Profil Admin
            </Text>
          </TouchableOpacity>
        </View>
        
        <TouchableOpacity onPress={() => { logout(); router.replace("/"); }} style={styles.logoutBtn}>
          <Text style={{ color: "#DC2626", fontWeight: "bold" }}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* BAGIAN 1: STATISTIK */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{users.length}</Text>
          <Text style={styles.statLabel}>Total Pengguna 👥</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: "#D97706" }]}>{pendingJobs.length}</Text>
          <Text style={styles.statLabel}>Butuh Review ⏳</Text>
        </View>
      </View>

      {/* BAGIAN 2: REVIEW LOWONGAN */}
      <Text style={styles.sectionTitle}>📝 Review Lowongan Baru</Text>
      {pendingJobs.length === 0 ? (
        <Text style={styles.emptyText}>Tidak ada lowongan yang menunggu review. 🎉</Text>
      ) : (
        pendingJobs.map((item) => (
          <View key={item.id} style={styles.card}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Text style={styles.jobTitle}>{item.title}</Text>
              <Text style={{ fontSize: 18 }}>🪙</Text>
            </View>
            <Text style={styles.jobInfo}>Dari: {item.partnerName}</Text>
            <Text style={styles.jobInfo}>{item.category} • {item.location}</Text>
            
            <View style={styles.actionRow}>
              <TouchableOpacity style={[styles.btn, styles.btnReject]} onPress={() => handleVerify(item.id, "REJECTED")}>
                <Text style={styles.btnText}>❌ Tolak</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, styles.btnAccept]} onPress={() => handleVerify(item.id, "PUBLISHED")}>
                <Text style={styles.btnText}>✅ Setujui</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}

      {/* BAGIAN 3: AKTIVITAS SISTEM */}
      <Text style={styles.sectionTitle}>📊 Aktivitas Terbaru Sistem</Text>
      {activities.length === 0 ? (
        <Text style={styles.emptyText}>Belum ada aktivitas.</Text>
      ) : (
        activities.map((act) => (
          <View key={act.id} style={styles.activityCard}>
            <Text style={styles.activityText}>{act.text}</Text>
            <Text style={styles.activityTime}>
              Status: {act.status} • {new Date(act.createdAt).toLocaleString("id-ID")}
            </Text>
          </View>
        ))
      )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#F0FDF4", maxWidth: 600, width: "100%", alignSelf: "center", flexGrow: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F0FDF4" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 20, marginBottom: 20 },
  title: { fontSize: 24, fontWeight: "900", color: "#064E3B" }, 
  logoutBtn: { backgroundColor: "#FEE2E2", paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
  sectionTitle: { fontSize: 18, fontWeight: "bold", color: "#064E3B", marginTop: 20, marginBottom: 10 },
  
  // Statistik
  statsRow: { flexDirection: "row", gap: 10, marginBottom: 10 },
  statBox: { flex: 1, backgroundColor: "white", padding: 20, borderRadius: 16, alignItems: "center", shadowColor: "#10B981", shadowOpacity: 0.1, shadowRadius: 8, elevation: 2 },
  statNumber: { fontSize: 28, fontWeight: "900", color: "#10B981" },
  statLabel: { fontSize: 12, color: "#047857", marginTop: 4, fontWeight: "bold" },
  
  // Kartu Lowongan
  card: { backgroundColor: "white", padding: 16, borderRadius: 16, marginBottom: 12, borderLeftWidth: 6, borderLeftColor: "#F59E0B", elevation: 2 }, // Aksen emas untuk pending
  jobTitle: { fontSize: 16, fontWeight: "bold", color: "#064E3B" },
  jobInfo: { color: "#6B7280", fontSize: 12, marginTop: 4 },
  actionRow: { flexDirection: "row", gap: 10, marginTop: 15 },
  btn: { flex: 1, padding: 12, borderRadius: 8, alignItems: "center" },
  btnReject: { backgroundColor: "#FEE2E2" },
  btnAccept: { backgroundColor: "#10B981" },
  btnText: { fontWeight: "bold", fontSize: 14, color: "#064E3B" },
  
  // Kartu Aktivitas
  activityCard: { backgroundColor: "white", padding: 14, borderRadius: 12, marginBottom: 8, borderLeftWidth: 4, borderLeftColor: "#10B981" },
  activityText: { fontSize: 14, color: "#064E3B", fontWeight: "bold" },
  activityTime: { fontSize: 11, color: "#6B7280", marginTop: 4 },
  emptyText: { color: "#047857", fontStyle: "italic", marginBottom: 20 },
});