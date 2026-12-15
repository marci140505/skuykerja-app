import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { apiFetch } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { useToast } from "../../lib/toast";

export default function AdminDashboard() {
  const [pendingJobs, setPendingJobs] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [usersCount, setUsersCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const router = useRouter();
  const { token, logout } = useAuth();
  const { showToast } = useToast();

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const jobsRes = await apiFetch(
        "/admin/jobs?status=PENDING_REVIEW",
        {},
        token!,
      );
      const actRes = await apiFetch("/admin/activities", {}, token!);
      const usersRes = await apiFetch("/admin/users", {}, token!);

      setPendingJobs(jobsRes.items);
      setActivities(actRes.items);
      setUsersCount(usersRes.total); // Ambil total angka saja
    } catch (err: any) {
      showToast("Gagal memuat data admin.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleVerify = async (
    jobId: string,
    status: "PUBLISHED" | "REJECTED",
  ) => {
    try {
      await apiFetch(
        `/admin/jobs/${jobId}/verify`,
        {
          method: "PATCH",
          body: JSON.stringify({
            status,
            rejectionReason:
              status === "REJECTED" ? "Tidak memenuhi syarat" : undefined,
          }),
        },
        token!,
      );

      showToast(
        `Lowongan berhasil di-${status === "PUBLISHED" ? "Setujui" : "Tolak"}.`,
        "success",
      );
      fetchAdminData();
    } catch (error: any) {
      showToast(error.message || "Gagal memproses lowongan.", "error");
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#10B981" />
        <Text style={{ marginTop: 10, color: "#FFFFFF", fontWeight: "bold" }}>
          Memuat data Admin... ⏳
        </Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Header Admin */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Dasbor Admin 👑</Text>
          <TouchableOpacity
            onPress={() => router.push("/profile")}
            style={{ marginTop: 5 }}
          >
            <Text
              style={{
                color: "#10B981",
                fontSize: 12,
                textDecorationLine: "underline",
                fontWeight: "bold",
              }}
            >
              👤 Edit Profil Admin
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={() => {
            logout();
            router.replace("/");
          }}
          style={styles.logoutBtn}
        >
          <Text style={{ color: "#EF4444", fontWeight: "bold" }}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* BAGIAN 1: STATISTIK */}
      <View style={styles.statsRow}>
        {/* Kotak Pengguna yang bisa diklik */}
        <TouchableOpacity
          style={styles.statBox}
          onPress={() => router.push("/admin/users")}
        >
          <Text style={styles.statNumber}>{usersCount}</Text>
          <Text style={styles.statLabel}>Total Pengguna 👥</Text>
          <Text style={styles.statHint}>(Klik untuk detail)</Text>
        </TouchableOpacity>

        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: "#F59E0B" }]}>
            {pendingJobs.length}
          </Text>
          <Text style={styles.statLabel}>Butuh Review ⏳</Text>
        </View>
      </View>

      {/* BAGIAN 2: REVIEW LOWONGAN */}
      <Text style={styles.sectionTitle}>📝 Review Lowongan Baru</Text>
      {pendingJobs.length === 0 ? (
        <Text style={styles.emptyText}>
          Tidak ada lowongan yang menunggu review. 🎉
        </Text>
      ) : (
        pendingJobs.map((item) => (
          <View key={item.id} style={styles.card}>
            <View
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              <Text style={styles.jobTitle}>{item.title}</Text>
              <Text style={{ fontSize: 18 }}>🪙</Text>
            </View>
            <Text style={styles.jobInfo}>Dari: {item.partnerName}</Text>
            <Text style={styles.jobInfo}>
              {item.category} • {item.location}
            </Text>

            <View style={styles.actionRow}>
              <TouchableOpacity
                style={[styles.btn, styles.btnReject]}
                onPress={() => handleVerify(item.id, "REJECTED")}
              >
                <Text style={styles.btnTextReject}>❌ Tolak</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.btn, styles.btnAccept]}
                onPress={() => handleVerify(item.id, "PUBLISHED")}
              >
                <Text style={styles.btnTextAccept}>✅ Setujui</Text>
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
              Status: {act.status} •{" "}
              {new Date(act.createdAt).toLocaleString("id-ID")}
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#061A12",
    maxWidth: 600,
    width: "100%",
    alignSelf: "center",
    flexGrow: 1,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#061A12",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 20,
  },
  title: { fontSize: 24, fontWeight: "900", color: "#FFFFFF" },
  logoutBtn: {
    backgroundColor: "#2A1215",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#EF4444",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginTop: 25,
    marginBottom: 10,
  },

  // Statistik
  statsRow: { flexDirection: "row", gap: 10, marginBottom: 10 },
  statBox: {
    flex: 1,
    backgroundColor: "#112C21",
    padding: 20,
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#1F4434",
  },
  statNumber: { fontSize: 28, fontWeight: "900", color: "#10B981" },
  statLabel: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 4,
    fontWeight: "bold",
  },
  statHint: { fontSize: 10, color: "#6B7280", marginTop: 5 },

  // Kartu Lowongan
  card: {
    backgroundColor: "#112C21",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderLeftWidth: 6,
    borderLeftColor: "#F59E0B",
    borderRightWidth: 1,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#1F4434",
  },
  jobTitle: { fontSize: 16, fontWeight: "bold", color: "#FFFFFF" },
  jobInfo: { color: "#9CA3AF", fontSize: 12, marginTop: 4 },
  actionRow: { flexDirection: "row", gap: 10, marginTop: 15 },
  btn: { flex: 1, padding: 12, borderRadius: 8, alignItems: "center" },
  btnReject: {
    backgroundColor: "#2A1215",
    borderWidth: 1,
    borderColor: "#EF4444",
  },
  btnAccept: { backgroundColor: "#10B981" },
  btnTextReject: { fontWeight: "bold", fontSize: 14, color: "#EF4444" },
  btnTextAccept: { fontWeight: "bold", fontSize: 14, color: "#061A12" },

  // Kartu Aktivitas
  activityCard: {
    backgroundColor: "#112C21",
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#10B981",
    borderRightWidth: 1,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#1F4434",
  },
  activityText: { fontSize: 14, color: "#FFFFFF", fontWeight: "bold" },
  activityTime: { fontSize: 11, color: "#9CA3AF", marginTop: 4 },
  emptyText: { color: "#6B7280", fontStyle: "italic", marginBottom: 20 },
});
