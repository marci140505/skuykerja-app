import { useEffect, useState } from "react";
import { StyleSheet, Text, View, FlatList, ActivityIndicator, TouchableOpacity } from "react-native";
import { apiFetch } from "../lib/api";
import { useRouter } from "expo-router";
import { useAuth } from "../lib/auth";

export default function HomeScreen() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { token, user, logout } = useAuth();

  useEffect(() => {
    if (user?.role !== "PARTNER") {
      apiFetch("/jobs")
        .then((data) => setJobs(data.items))
        .catch((err) => console.log(err))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>SkuyKerja 🤑</Text>
          {user ? (
            <View>
              <Text style={styles.subtitle}>
                Halo, {user.name || "Pengguna"} ({user.role || "GUEST"})
              </Text>
              <TouchableOpacity
                onPress={() => router.push("/profile")}
                style={{ marginTop: 5, alignSelf: "flex-start" }}
              >
                <Text style={styles.editProfileText}>👤 Edit Profil Saya</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Text style={styles.subtitle}>Cari kerja paruh waktu, raih cuan! 💰</Text>
          )}
        </View>

        {token ? (
          <TouchableOpacity
            onPress={() => { logout(); router.replace("/"); }}
            style={styles.logoutBtn}
          >
            <Text style={{ color: "#EF4444", fontWeight: "bold" }}>Logout</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.loginButton} onPress={() => router.push("/login")}>
            <Text style={styles.loginButtonText}>Login 🔑</Text>
          </TouchableOpacity>
        )}
      </View>

      {user?.role === "PARTNER" ? (
        <View style={styles.center}>
          <Text style={{ marginBottom: 20, fontSize: 16, color: "#FFFFFF", fontWeight: "bold" }}>
            Anda login sebagai Mitra Pemberi Kerja. 🏢
          </Text>
          <TouchableOpacity style={styles.primaryButton} onPress={() => router.push("/partner/Dashboard")}>
            <Text style={styles.primaryButtonText}>Masuk ke Dasbor Mitra</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {user?.role === "STUDENT" ? (
            <TouchableOpacity style={styles.dashboardButton} onPress={() => router.push("/student/Dashboard")}>
              <Text style={styles.dashboardButtonText}>📋 Lihat Status Lamaran Saya</Text>
            </TouchableOpacity>
          ) : null}

          {!user ? (
            <View style={styles.banner}>
              <Text style={styles.bannerText}>✨ Temukan Lowongan Impianmu di Sini!</Text>
              <Text style={styles.bannerSub}>Daftar sekarang dan mulai hasilkan uang saku tambahan.</Text>
            </View>
          ) : null}

          <Text style={styles.sectionTitle}>Lowongan Tersedia 🪙</Text>

          {loading ? (
            <ActivityIndicator size="large" color="#10B981" style={{ flex: 1 }} />
          ) : (
            <FlatList
              data={jobs}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                const isTaken = item.applicationCount > 0;
                return (
                  <TouchableOpacity 
                    style={[styles.card, isTaken && { borderLeftColor: "#EF4444" }]} 
                    onPress={() => router.push(`/jobs/${item.id}`)}
                  >
                    <View style={styles.cardHeader}>
                      <Text style={styles.jobTitle}>{item.title || "Tanpa Judul"}</Text>
                      <Text style={styles.jobEmoji}>{isTaken ? "🔒" : "💰"}</Text>
                    </View>
                    <Text style={styles.jobInfo}>🏷️ {item.category || "-"}  •  📍 {item.location || "-"}</Text>
                    
                    <View style={styles.payContainer}>
                      <Text style={styles.payLabel}>Upah:</Text>
                      <Text style={styles.jobPay}>Rp {item.payAmount ? item.payAmount.toLocaleString("id-ID") : "0"}</Text>
                    </View>

                    {isTaken ? (
                      <View style={styles.takenBadge}>
                        <Text style={styles.takenText}>⚠️ Sudah Ada Pelamar (Tutup)</Text>
                      </View>
                    ) : null}
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={
                <Text style={styles.emptyText}>Belum ada lowongan tersedia saat ini. Cek lagi nanti ya!</Text>
              }
            />
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#061A12", maxWidth: 600, width: "100%", alignSelf: "center" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 20, marginBottom: 20 },
  title: { fontSize: 32, fontWeight: "900", color: "#FFFFFF" },
  subtitle: { fontSize: 14, color: "#10B981", marginTop: 2, fontWeight: "bold" },
  editProfileText: { color: "#10B981", fontSize: 12, fontWeight: "bold", textDecorationLine: "underline" },
  loginButton: { backgroundColor: "#F59E0B", paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  loginButtonText: { color: "#061A12", fontWeight: "900", fontSize: 14 },
  logoutBtn: { backgroundColor: "#2A1215", paddingHorizontal: 15, paddingVertical: 8, borderRadius: 12, borderWidth: 1, borderColor: "#EF4444" },
  
  primaryButton: { backgroundColor: "#10B981", padding: 15, borderRadius: 12, width: "100%", alignItems: "center" },
  primaryButtonText: { color: "#061A12", fontWeight: "900", fontSize: 16 },
  dashboardButton: { backgroundColor: "#112C21", padding: 16, borderRadius: 12, alignItems: "center", marginBottom: 20, borderWidth: 1, borderColor: "#10B981" },
  dashboardButtonText: { color: "#10B981", fontWeight: "bold", fontSize: 16 },
  
  banner: { backgroundColor: "#112C21", padding: 15, borderRadius: 12, borderWidth: 1, borderColor: "#10B981", marginBottom: 20 },
  bannerText: { fontSize: 16, fontWeight: "bold", color: "#FFFFFF" },
  bannerSub: { fontSize: 12, color: "#9CA3AF", marginTop: 4 },
  sectionTitle: { fontSize: 20, fontWeight: "900", color: "#FFFFFF", marginBottom: 15 },
  
  card: { backgroundColor: "#112C21", padding: 16, borderRadius: 16, marginBottom: 12, borderLeftWidth: 6, borderLeftColor: "#10B981", borderRightWidth: 1, borderTopWidth: 1, borderBottomWidth: 1, borderColor: "#1F4434", elevation: 3 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  jobTitle: { fontSize: 18, fontWeight: "900", color: "#FFFFFF", flex: 1 },
  jobEmoji: { fontSize: 24 },
  jobInfo: { color: "#9CA3AF", marginVertical: 8, fontSize: 14, fontWeight: "500" },
  payContainer: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: "#1F4434", paddingTop: 10, marginTop: 5 },
  payLabel: { fontSize: 12, color: "#6B7280", fontWeight: "bold" },
  jobPay: { color: "#10B981", fontWeight: "900", fontSize: 18 },
  takenBadge: { marginTop: 10, backgroundColor: "#2A1215", padding: 8, borderRadius: 8 },
  takenText: { color: "#EF4444", fontSize: 12, fontWeight: "bold", textAlign: "center" },
  emptyText: { textAlign: "center", marginTop: 20, color: "#9CA3AF", fontStyle: "italic" }
});