import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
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
      await apiFetch(
        `/jobs/${id}/applications`,
        {
          method: "POST",
          body: JSON.stringify({
            message: "Saya tertarik dengan lowongan ini.",
          }),
        },
        token,
      );

      showToast("Lamaran berhasil dikirim! Semoga beruntung! 🍀", "success");
      router.back();
    } catch (error: any) {
      showToast(error.message || "Gagal mengirim lamaran. Coba lagi.", "error");
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#061A12" />
        <Text style={{ marginTop: 10, color: "#FFFFFF", fontWeight: "bold" }}>
          Memuat detail lowongan... ⏳
        </Text>
      </View>
    );
  }

  if (!job) {
    return (
      <View style={styles.center}>
        <Text style={{ fontSize: 16, color: "#EF4444", fontWeight: "bold" }}>
          Lowongan tidak ditemukan atau sudah ditutup.
        </Text>
        <TouchableOpacity
          onPress={() => router.back()}
          style={{ marginTop: 20 }}
        >
          <Text style={{ color: "#10B981", fontWeight: "bold" }}>
            ← Kembali
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Format tanggal agar rapi
  const formatDate = (dateStr: string) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // CEK APAKAH SUDAH ADA PELAMAR
  const isTaken = job.applicationCount > 0;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity
        onPress={() => router.back()}
        style={{ marginBottom: 20, marginTop: 20 }}
      >
        <Text style={{ color: "#10B981", fontWeight: "bold" }}>← Kembali</Text>
      </TouchableOpacity>

      {/* KARTU UTAMA */}
      <View style={styles.mainCard}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>
            {job.title ? job.title : "Tanpa Judul"}
          </Text>
          <Text style={{ fontSize: 28 }}>{isTaken ? "🔒" : "🤑"}</Text>
        </View>

        <Text style={styles.company}>
          🏢 {job.partnerName ? job.partnerName : "Mitra SkuyKerja"}
        </Text>

        {/* BADGES (Kategori, Lokasi, Kuota/Status) */}
        <View style={styles.badgeContainer}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              🏷️ {job.category ? job.category : "Umum"}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.badge}
            onPress={() =>
              Linking.openURL(
                `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(job.location || "")}`,
              )
            }
          >
            <Text style={styles.badgeText}>
              📍 {job.location ? job.location : "Remote"} (Peta)
            </Text>
          </TouchableOpacity>

          {job.isRemote === true ? (
            <View
              style={[
                styles.badge,
                { backgroundColor: "#2C1D0A", borderColor: "#F59E0B" },
              ]}
            >
              <Text style={[styles.badgeText, { color: "#F59E0B" }]}>
                🌐 Remote
              </Text>
            </View>
          ) : null}

          {/* BADGE KUOTA ATAU STATUS TERKUNCI */}
          {isTaken ? (
            <View
              style={[
                styles.badge,
                { backgroundColor: "#2A1215", borderColor: "#EF4444" },
              ]}
            >
              <Text style={[styles.badgeText, { color: "#EF4444" }]}>
                🔒 Sudah Ada Pelamar
              </Text>
            </View>
          ) : (
            <View
              style={[
                styles.badge,
                { backgroundColor: "#0A2A1B", borderColor: "#10B981" },
              ]}
            >
              <Text style={[styles.badgeText, { color: "#10B981" }]}>
                👥 Kuota: {job.quota || 1} Orang
              </Text>
            </View>
          )}
        </View>

        {/* KOTAK JADWAL & WAKTU */}
        <View style={styles.timeBox}>
          <View style={styles.timeRow}>
            <Text style={styles.timeLabel}>📅 Tanggal:</Text>
            <Text style={styles.timeValue}>
              {formatDate(job.startAt)} - {formatDate(job.endAt)}
            </Text>
          </View>
          <View style={[styles.timeRow, { marginTop: 6 }]}>
            <Text style={styles.timeLabel}>⏰ Jam Kerja:</Text>
            <Text style={styles.timeValue}>
              {job.startTime || "08:00"} - {job.endTime || "17:00"}{" "}
              {job.timeZone || "WITA"}
            </Text>
          </View>
        </View>

        {/* KOTAK UPAH */}
        <View style={styles.payBox}>
          <Text style={styles.payLabel}>Estimasi Upah</Text>
          <Text style={styles.salary}>
            Rp {job.payAmount ? job.payAmount.toLocaleString("id-ID") : "0"}
            <Text style={{ fontSize: 14, color: "#10B981" }}>
              {" "}
              / {job.payType ? job.payType : "FIXED"}
            </Text>
          </Text>
        </View>
      </View>

      {/* DESKRIPSI */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>📝 Deskripsi Pekerjaan</Text>
        <Text style={styles.text}>
          {job.description ? job.description : "-"}
        </Text>
      </View>

      {/* PERSYARATAN */}
      {job.requirements ? (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>📋 Persyaratan</Text>
          <Text style={styles.text}>{job.requirements}</Text>
        </View>
      ) : null}

      {/* TOMBOL LAMAR / PESAN TERKUNCI */}
      {isTaken ? (
        <View style={styles.takenBox}>
          <Text style={styles.takenText}>
            🔒 Maaf, lowongan ini sudah ada pelamarnya.
          </Text>
        </View>
      ) : (
        <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
          <Text style={styles.applyButtonText}>
            Lamar Sekarang & Raih Cuan 💰
          </Text>
        </TouchableOpacity>
      )}

      <View style={{ height: 40 }} />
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

  // Kartu Utama
  mainCard: {
    backgroundColor: "#112C21",
    padding: 20,
    borderRadius: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#1F4434",
    borderTopWidth: 6,
    borderTopColor: "#10B981",
    elevation: 5,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  title: { fontSize: 24, fontWeight: "900", color: "#FFFFFF", flex: 1 },
  company: { fontSize: 16, color: "#10B981", marginTop: 8, fontWeight: "bold" },

  // Badges
  badgeContainer: {
    flexDirection: "row",
    marginVertical: 15,
    flexWrap: "wrap",
    gap: 8,
  },
  badge: {
    backgroundColor: "#0A1F16",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1F4434",
  },
  badgeText: { color: "#D1D5DB", fontSize: 12, fontWeight: "bold" },

  // Kotak Waktu
  timeBox: {
    backgroundColor: "#0A1F16",
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#10B981",
    marginBottom: 15,
  },
  timeRow: { flexDirection: "row", alignItems: "center" },
  timeLabel: { fontSize: 14, color: "#9CA3AF", fontWeight: "bold", width: 100 },
  timeValue: { fontSize: 14, color: "#FFFFFF", fontWeight: "bold", flex: 1 },

  // Kotak Upah
  payBox: {
    backgroundColor: "#061A12",
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#10B981",
  },
  payLabel: {
    fontSize: 12,
    color: "#10B981",
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  salary: { fontSize: 26, fontWeight: "900", color: "#FFFFFF", marginTop: 4 },

  // Section Card
  sectionCard: {
    backgroundColor: "#112C21",
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#1F4434",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "900",
    marginBottom: 12,
    color: "#FFFFFF",
  },
  text: { fontSize: 15, lineHeight: 24, color: "#D1D5DB" },

  // Tombol Lamar
  applyButton: {
    backgroundColor: "#10B981",
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
    shadowColor: "#10B981",
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 5,
  },
  applyButtonText: { color: "#061A12", fontWeight: "900", fontSize: 18 },

  // Kotak Terkunci (Jika sudah ada pelamar)
  takenBox: {
    backgroundColor: "#2A1215",
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#EF4444",
  },
  takenText: { color: "#EF4444", fontWeight: "900", fontSize: 16 },
});
