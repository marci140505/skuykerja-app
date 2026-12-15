import { useEffect, useState, useCallback } from "react";
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, Linking } from "react-native";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import { apiFetch } from "../../../lib/api";
import { useAuth } from "../../../lib/auth";
import { useToast } from "../../../lib/toast";

export default function ViewApplicantsScreen() {
  const { id } = useLocalSearchParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { token } = useAuth();
  const { showToast } = useToast();

  const fetchApplicants = () => {
    apiFetch(`/partner/jobs/${id}/applications`, {}, token!)
      .then((res) => setData(res))
      .catch((err) => console.log(err))
      .finally(() => setLoading(false));
  };

  useFocusEffect(useCallback(() => { fetchApplicants(); }, [id]));

  const handleAction = async (appId: string, status: "ACCEPTED" | "REJECTED") => {
    try {
      const res = await apiFetch(`/partner/applications/${appId}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }, token!);
      
      if (res.message) showToast(res.message, "success");
      else showToast(`Lamaran berhasil di-${status === "ACCEPTED" ? "terima" : "tolak"}.`, "success");
      
      fetchApplicants();
    } catch (error: any) {
      showToast(error.message || "Gagal memproses lamaran.", "error");
    }
  };

  if (loading) return <ActivityIndicator size="large" color="#10B981" style={{ flex: 1, backgroundColor: "#061A12" }} />;

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 20, marginTop: 20 }}>
        <Text style={{ color: "#10B981", fontWeight: "bold" }}>← Kembali ke Dasbor</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Pelamar Lowongan 👥</Text>
      <Text style={styles.subtitle}>{data?.job?.title || "Memuat..."}</Text>

      <FlatList
        data={data?.items || []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text style={styles.studentName}>{item.student?.name ? item.student.name : "Mahasiswa"}</Text>
              {item.status === "ACCEPTED" && <Text style={{ fontSize: 20 }}>✅</Text>}
              {item.status === "REJECTED" && <Text style={{ fontSize: 20 }}>❌</Text>}
            </View>
            
            <Text style={styles.studentInfo}>🏫 {item.student?.campus ? item.student.campus : "-"}</Text>
            
            <TouchableOpacity 
              style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}
              onPress={() => {
                const phone = item.student?.phone?.replace(/^0/, '62');
                if (phone) Linking.openURL(`https://wa.me/${phone}`);
                else showToast("Nomor HP mahasiswa tidak tersedia.", "error");
              }}
            >
              <Text style={styles.waText}>📞 {item.student?.phone || "-"} (Chat WA)</Text>
            </TouchableOpacity>
            
            {item.message ? (
              <View style={styles.messageBox}>
                <Text style={styles.message}>"{item.message}"</Text>
              </View>
            ) : null}
            
            <Text style={styles.statusText}>Status: {item.status ? item.status : "PENDING"}</Text>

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
  container: { flex: 1, padding: 20, backgroundColor: "#061A12", maxWidth: 600, width: "100%", alignSelf: "center" },
  title: { fontSize: 24, fontWeight: "900", color: "#FFFFFF", marginBottom: 5 },
  subtitle: { fontSize: 16, color: "#10B981", marginBottom: 20, fontWeight: "bold" },
  card: { backgroundColor: "#112C21", padding: 16, borderRadius: 16, marginBottom: 12, borderLeftWidth: 6, borderLeftColor: "#10B981", borderRightWidth: 1, borderTopWidth: 1, borderBottomWidth: 1, borderColor: "#1F4434", elevation: 2 },
  studentName: { fontSize: 18, fontWeight: "bold", color: "#FFFFFF" },
  studentInfo: { color: "#9CA3AF", fontSize: 14, marginTop: 6 },
  waText: { color: "#10B981", fontSize: 14, fontWeight: "bold", textDecorationLine: "underline" },
  messageBox: { marginTop: 10, backgroundColor: "#0A1F16", padding: 10, borderRadius: 8, borderWidth: 1, borderColor: "#1F4434" },
  message: { fontStyle: "italic", color: "#D1D5DB" },
  statusText: { marginTop: 12, fontWeight: "bold", color: "#D1D5DB" },
  actionRow: { flexDirection: "row", gap: 10, marginTop: 15 },
  btn: { flex: 1, padding: 12, borderRadius: 8, alignItems: "center" },
  btnReject: { backgroundColor: "#2A1215", borderWidth: 1, borderColor: "#EF4444" },
  btnAccept: { backgroundColor: "#10B981" },
  btnTextReject: { color: "#EF4444", fontWeight: "bold" },
  btnTextAccept: { color: "#061A12", fontWeight: "bold" },
  emptyText: { textAlign: "center", marginTop: 20, color: "#9CA3AF", fontStyle: "italic" }
});