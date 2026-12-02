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
      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>SkuyKerja 🤑</Text>
          {user ? (
            <View>
              <Text style={styles.subtitle}>Halo, {user.name} ({user.role})</Text>
              <TouchableOpacity onPress={() => router.push("/profile")} style={{ marginTop: 5, alignSelf: "flex-start" }}>
                <Text style={{ color: "#059669", fontSize: 12, fontWeight: "bold", textDecorationLine: "underline" }}>
                  👤 Edit Profil Saya
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Text style={styles.subtitle}>Cari kerja paruh waktu, raih cuan! 💰</Text>
          )}
        </View>

        {token ? (
          <TouchableOpacity onPress={() => { logout(); router.replace("/"); }} style={styles.logoutBtn}>
            <Text style={{ color: "#DC2626", fontWeight: "bold" }}>Logout</Text>
          </TouchableOpacity>
        ) : (
          // TOMBOL LOGIN UNTUK PENGUNJUNG (Warna Emas agar mencolok)
          <TouchableOpacity style={styles.loginButton} onPress={() => router.push("/login")}>
            <Text style={styles.loginButtonText}>Login 🔑</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* JIKA YANG LOGIN ADALAH MITRA */}
      {user?.role === "PARTNER" ? (
        <View style={styles.center}>
          <Text style={{ marginBottom: 20, fontSize: 16, color: "#064E3B", fontWeight: "bold" }}>
            Anda login sebagai Mitra Pemberi Kerja. 🏢
          </Text>
          <TouchableOpacity style={styles.primaryButton} onPress={() => router.push("/partner/Dashboard")}>
            <Text style={styles.primaryButtonText}>Masuk ke Dasbor Mitra</Text>
          </TouchableOpacity>
        </View>
      ) : (
        /* TAMPILAN DAFTAR LOWONGAN (Untuk Mahasiswa & Pengunjung) */
        <>
          {user?.role === "STUDENT" && (
            <TouchableOpacity style={styles.dashboardButton} onPress={() => router.push("/student/Dashboard")}>
              <Text style={styles.dashboardButtonText}>📋 Lihat Status Lamaran Saya</Text>
            </TouchableOpacity>
          )}

          {/* Banner Khusus Pengunjung yang Belum Login */}
          {!user && (
            <View style={styles.banner}>
              <Text style={styles.bannerText}>✨ Temukan Lowongan Impianmu di Sini!</Text>
              <Text style={styles.bannerSub}>Daftar sekarang dan mulai hasilkan uang saku tambahan.</Text>
            </View>
          )}

          <Text style={styles.sectionTitle}>Lowongan Tersedia 🪙</Text>

          {loading ? (
            <ActivityIndicator size="large" color="#10B981" style={{ flex: 1 }} />
          ) : (
            <FlatList
              data={jobs}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.card} onPress={() => router.push(`/jobs/${item.id}`)}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.jobTitle}>{item.title}</Text>
                    <Text style={styles.jobEmoji}>💰</Text>
                  </View>
                  <Text style={styles.jobInfo}>🏷️ {item.category}  •  📍 {item.location}</Text>
                  <View style={styles.payContainer}>
                    <Text style={styles.payLabel}>Upah:</Text>
                    <Text style={styles.jobPay}>Rp {item.payAmount?.toLocaleString("id-ID")}</Text>
                  </View>
                </TouchableOpacity>
              )}
              ListEmptyComponent={<Text style={styles.emptyText}>Belum ada lowongan tersedia saat ini. Cek lagi nanti ya!</Text>}
            />
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#F0FDF4", maxWidth: 600, width: "100%", alignSelf: "center" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 20, marginBottom: 20 },
  
  // Teks Header
  title: { fontSize: 32, fontWeight: "900", color: "#064E3B" },
  subtitle: { fontSize: 14, color: "#047857", marginTop: 2 },
  
  // Tombol Login Pengunjung (Warna Emas)
  loginButton: { backgroundColor: "#F59E0B", paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, shadowColor: "#F59E0B", shadowOpacity: 0.3, shadowRadius: 5, elevation: 3 },
  loginButtonText: { color: "white", fontWeight: "900", fontSize: 14 },
  
  // Tombol Logout
  logoutBtn: { backgroundColor: "#FEE2E2", paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
  
  // Tombol Dasbor
  primaryButton: { backgroundColor: "#10B981", padding: 15, borderRadius: 12, width: "100%", alignItems: "center" },
  primaryButtonText: { color: "white", fontWeight: "bold", fontSize: 16 },
  dashboardButton: { backgroundColor: "#064E3B", padding: 14, borderRadius: 12, alignItems: "center", marginBottom: 15 },
  dashboardButtonText: { color: "white", fontWeight: "bold", fontSize: 16 },
  
  // Banner Pengunjung
  banner: { backgroundColor: "#ECFDF5", padding: 15, borderRadius: 12, borderWidth: 1, borderColor: "#10B981", marginBottom: 20 },
  bannerText: { fontSize: 16, fontWeight: "bold", color: "#064E3B" },
  bannerSub: { fontSize: 12, color: "#047857", marginTop: 4 },

  sectionTitle: { fontSize: 18, fontWeight: "900", color: "#064E3B", marginBottom: 10 },
  
  // Kartu Lowongan (Gaya Cuan)
  card: { backgroundColor: "white", padding: 16, borderRadius: 16, marginBottom: 12, borderLeftWidth: 6, borderLeftColor: "#10B981", shadowColor: "#10B981", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 3 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  jobTitle: { fontSize: 18, fontWeight: "900", color: "#064E3B", flex: 1 },
  jobEmoji: { fontSize: 24 },
  jobInfo: { color: "#6B7280", marginVertical: 8, fontSize: 14, fontWeight: "500" },
  payContainer: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: "#F3F4F6", paddingTop: 10, marginTop: 5 },
  payLabel: { fontSize: 12, color: "#9CA3AF", fontWeight: "bold" },
  jobPay: { color: "#059669", fontWeight: "900", fontSize: 18 },
  emptyText: { textAlign: "center", marginTop: 20, color: "#047857", fontStyle: "italic" }
});