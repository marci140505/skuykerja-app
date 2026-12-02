import { useEffect, useState, useCallback } from "react";
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from "react-native";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import { apiFetch } from "../../../lib/api";
import { useAuth } from "../../../lib/auth";
import { useToast } from "../../../lib/toast";

export default function ViewApplicantsScreen() {
  const { id } = useLocalSearchParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();
  const router = useRouter();
  const { token } = useAuth();

  const fetchApplicants = () => {
    apiFetch(`/partner/jobs/${id}/applications`, {}, token!)
      .then((res) => setData(res))
      .catch((err) => console.log(err))
      .finally(() => setLoading(false));
  };

  useFocusEffect(useCallback(() => { fetchApplicants(); }, [id]));

  const handleAction = async (appId: string, status: "ACCEPTED" | "REJECTED") => {
    try {
      await apiFetch(`/partner/applications/${appId}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }, token!);
      
      showToast(`Lamaran berhasil di-${status === "ACCEPTED" ? "terima ✅" : "tolak ❌"}.`, "success");
      fetchApplicants();
    } catch (error: any) {
      showToast(error.message || "Gagal memperbarui status lamaran. Coba lagi.", "error");
    }
  };

  if (loading) return <ActivityIndicator size="large" color="#10B981" style={{ flex: 1, backgroundColor: "#F0FDF4" }} />;

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 20, marginTop: 20 }}>
        <Text style={{ color: "#059669", fontWeight: "bold" }}>← Kembali ke Dasbor</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Pelamar Lowongan 👥</Text>
      <Text style={styles.subtitle}>{data?.job?.title || "Memuat..."}</Text>

      <FlatList
        data={data?.items || []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text style={styles.studentName}>{item.student?.name}</Text>
              {item.status === "ACCEPTED" && <Text style={{ fontSize: 20 }}>✅</Text>}
              {item.status === "REJECTED" && <Text style={{ fontSize: 20 }}>❌</Text>}
            </View>
            
            <Text style={styles.studentInfo}>🏫 {item.student?.campus || "-"} • 📞 {item.student?.phone || "-"}</Text>
            
            {item.message ? (
              <View style={styles.messageBox}>
                <Text style={styles.message}>"{item.message}"</Text>
              </View>
            ) : null}
            
            <Text style={styles.statusText}>Status: {item.status}</Text>

            {item.status === "PENDING" && (
              <View style={styles.actionRow}>
                <TouchableOpacity style={[styles.btn, styles.btnReject]} onPress={() => handleAction(item.id, "REJECTED")}>
                  <Text style={styles.btnTextReject}>Tolak</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btn, styles.btnAccept]} onPress={() => handleAction(item.id, "ACCEPTED")}>
                  <Text style={styles.btnTextAccept}>Terima</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>Belum ada mahasiswa yang melamar.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#F0FDF4", maxWidth: 600, width: "100%", alignSelf: "center" },
  title: { fontSize: 24, fontWeight: "900", color: "#064E3B", marginBottom: 5 },
  subtitle: { fontSize: 16, color: "#047857", marginBottom: 20, fontWeight: "bold" },
  card: { backgroundColor: "white", padding: 16, borderRadius: 16, marginBottom: 12, borderLeftWidth: 6, borderLeftColor: "#10B981", elevation: 2 },
  studentName: { fontSize: 18, fontWeight: "bold", color: "#064E3B" },
  studentInfo: { color: "#6B7280", fontSize: 14, marginTop: 6 },
  messageBox: { marginTop: 10, backgroundColor: "#F9FAFB", padding: 10, borderRadius: 8, borderWidth: 1, borderColor: "#D1FAE5" },
  message: { fontStyle: "italic", color: "#047857" },
  statusText: { marginTop: 12, fontWeight: "bold", color: "#064E3B" },
  actionRow: { flexDirection: "row", gap: 10, marginTop: 15 },
  btn: { flex: 1, padding: 12, borderRadius: 8, alignItems: "center" },
  btnReject: { backgroundColor: "#FEE2E2" },
  btnAccept: { backgroundColor: "#10B981" },
  btnTextReject: { color: "#DC2626", fontWeight: "bold" },
  btnTextAccept: { color: "white", fontWeight: "bold" },
  emptyText: { textAlign: "center", marginTop: 20, color: "#047857", fontStyle: "italic" }
});