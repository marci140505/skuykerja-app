import { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, Alert, Platform } from "react-native";
import { useRouter } from "expo-router";
import { apiFetch } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { useToast } from "../../lib/toast";

export default function AdminUsersScreen() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { token } = useAuth();
  const { showToast } = useToast();

  const fetchUsers = () => {
    apiFetch("/admin/users", {}, token!)
      .then((res) => setUsers(res.items))
      .catch((err) => showToast("Gagal memuat daftar pengguna.", "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleStatus = (userId: string, isActive: boolean) => {
    const action = isActive ? "menonaktifkan" : "mengaktifkan";
    
    const confirmAction = () => {
      apiFetch(`/admin/users/${userId}/toggle-status`, { method: "PATCH" }, token!)
        .then((res) => {
          showToast(res.message, "success");
          // Update local state tanpa fetch ulang
          setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, isActive: !isActive } : u));
        })
        .catch((err) => showToast(err.message || "Gagal mengubah status.", "error"));
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Yakin ingin ${action} akun ini?`)) confirmAction();
    } else {
      Alert.alert("Konfirmasi", `Yakin ingin ${action} akun ini?`, [
        { text: "Batal", style: "cancel" },
        { text: "Ya", onPress: confirmAction }
      ]);
    }
  };

  const getRoleBadge = (role: string) => {
    if (role === "ADMIN") return { text: "ADMIN", color: "#EF4444", bg: "#2A1215", border: "#EF4444" };
    if (role === "PARTNER") return { text: "MITRA", color: "#F59E0B", bg: "#2C1D0A", border: "#F59E0B" };
    return { text: "MAHASISWA", color: "#10B981", bg: "#0A2A1B", border: "#10B981" };
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={{ color: "#10B981", fontWeight: "bold", fontSize: 16 }}>← Kembali</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Daftar Pengguna 👥</Text>
        <View style={{ width: 60 }} /> 
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#10B981" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const badge = getRoleBadge(item.role);
            return (
              <View style={[styles.userCard, !item.isActive && { opacity: 0.5, borderLeftColor: "#EF4444" }]}>
                <View style={styles.userHeader}>
                  <Text style={styles.userName}>{item.name || "Tanpa Nama"}</Text>
                  <View style={[styles.badge, { backgroundColor: badge.bg, borderColor: badge.border }]}>
                    <Text style={{ color: badge.color, fontSize: 10, fontWeight: "bold" }}>{badge.text}</Text>
                  </View>
                </View>
                
                <Text style={styles.userEmail}>✉️ {item.email}</Text>
                {item.nik ? <Text style={styles.userInfo}>🆔 NIK: {item.nik}</Text> : null}
                {item.role === "STUDENT" && <Text style={styles.userInfo}>🏫 {item.campus || "Kampus belum diisi"}</Text>}
                {item.role === "PARTNER" && <Text style={styles.userInfo}>🏢 {item.companyName || "Usaha belum diisi"}</Text>}

                {/* Tombol Suspend (Hanya untuk selain ADMIN) */}
                {item.role !== "ADMIN" && (
                  <TouchableOpacity 
                    style={[styles.suspendButton, item.isActive ? styles.suspendBtnRed : styles.suspendBtnGreen]} 
                    onPress={() => handleToggleStatus(item.id, item.isActive)}
                  >
                    <Text style={[styles.suspendText, item.isActive ? {color: "#EF4444"} : {color: "#10B981"}]}>
                      {item.isActive ? "🛑 Nonaktifkan Akun" : "✅ Aktifkan Akun"}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          }}
          ListEmptyComponent={<Text style={styles.emptyText}>Belum ada pengguna terdaftar.</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#061A12", maxWidth: 600, width: "100%", alignSelf: "center" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 20, marginBottom: 20 },
  backButton: { paddingVertical: 5 },
  title: { fontSize: 20, fontWeight: "900", color: "#FFFFFF" },
  
  userCard: { backgroundColor: "#112C21", padding: 16, borderRadius: 16, marginBottom: 12, borderLeftWidth: 4, borderLeftColor: "#10B981", borderRightWidth: 1, borderTopWidth: 1, borderBottomWidth: 1, borderColor: "#1F4434" },
  userHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  userName: { fontSize: 16, fontWeight: "bold", color: "#FFFFFF", flex: 1 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, borderWidth: 1 },
  userEmail: { fontSize: 13, color: "#D1D5DB", marginBottom: 6 },
  userInfo: { fontSize: 12, color: "#9CA3AF", fontStyle: "italic", marginTop: 2 },
  
  suspendButton: { marginTop: 12, padding: 10, borderRadius: 8, alignItems: "center", borderWidth: 1 },
  suspendBtnRed: { backgroundColor: "#2A1215", borderColor: "#EF4444" },
  suspendBtnGreen: { backgroundColor: "#0A2A1B", borderColor: "#10B981" },
  suspendText: { fontWeight: "bold", fontSize: 12 },
  
  emptyText: { color: "#6B7280", fontStyle: "italic", textAlign: "center", marginTop: 20 },
});