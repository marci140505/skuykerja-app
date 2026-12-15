import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Platform, KeyboardAvoidingView } from "react-native";
import { useRouter } from "expo-router";
import { apiFetch } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { useToast } from "../../lib/toast";
import DateTimePicker from '@react-native-community/datetimepicker';

export default function CreateJobScreen() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [payAmount, setPayAmount] = useState("");
  const [requirements, setRequirements] = useState("");
  const [quota, setQuota] = useState("1");
  
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  const [startTime, setStartTime] = useState(new Date());
  const [endTime, setEndTime] = useState(new Date());
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [timeZone, setTimeZone] = useState("WITA");
  
  const router = useRouter();
  const { token } = useAuth();
  const { showToast } = useToast();

  const handleSubmit = async () => {
    // 1. Cek kolom kosong
    if (!title || !description || !category || !location || !payAmount || !quota) {
      showToast("Harap isi semua kolom wajib!", "error");
      return;
    }

    // 2. Cek validasi panjang teks (Sesuai aturan Backend)
    if (title.length < 3 || description.length < 10) {
      showToast("Judul minimal 3 karakter, Deskripsi minimal 10 karakter.", "error");
      return;
    }

    // 3. Cek apakah Upah dan Kuota benar-benar angka
    const parsedPay = parseInt(payAmount);
    const parsedQuota = parseInt(quota);

    if (isNaN(parsedPay) || isNaN(parsedQuota)) {
      showToast("Upah dan Kuota harus berupa angka yang valid.", "error");
      return;
    }

    try {
      // Ganti dengan fungsi yang lebih aman
      const formatTime = (date: Date) => {
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
      };
      
      const payload = {
        title, 
        description, 
        category, 
        location,
        payAmount: parsedPay, // Gunakan hasil parseInt
        payType: "FIXED", 
        requirements,
        startAt: startDate.toISOString(),
        endAt: endDate.toISOString(),
        startTime: formatTime(startTime),
        endTime: formatTime(endTime),
        timeZone,
        quota: parsedQuota // Gunakan hasil parseInt
      };

      console.log("Mengirim data:", payload); // Cek di terminal apakah datanya sudah benar

      await apiFetch("/partner/jobs", {
        method: "POST",
        body: JSON.stringify(payload),
      }, token!);

      showToast("Lowongan berhasil dibuat!", "success");
      router.back();
    } catch (error: any) {
      showToast(error.message || "Gagal membuat lowongan.", "error");
    }
  };
  // Handler Date Picker (Aman untuk Web & Mobile)
  const onChangeDate = (event: any, selectedDate?: Date, type?: string) => {
    if (Platform.OS === 'android') {
      setShowStartPicker(false); setShowEndPicker(false);
      setShowStartTimePicker(false); setShowEndTimePicker(false);
    }
    if (selectedDate) {
      if (type === "startDate") setStartDate(selectedDate);
      if (type === "endDate") setEndDate(selectedDate);
      if (type === "startTime") setStartTime(selectedDate);
      if (type === "endTime") setEndTime(selectedDate);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: "#061A12" }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 20, marginTop: 20 }}>
          <Text style={{ color: "#10B981", fontWeight: "bold" }}>← Kembali ke Dasbor</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Buat Lowongan Baru 📝</Text>
        <Text style={styles.subtitle}>Temukan mahasiswa berbakat untuk membantu usahamu.</Text>

        <View style={styles.formCard}>
          <Text style={styles.label}>Judul Pekerjaan *</Text>
          <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="Misal: Kru Acara Seminar" placeholderTextColor="#6B7280" />

          <Text style={styles.label}>Deskripsi Pekerjaan *</Text>
          <TextInput style={[styles.input, { height: 80 }]} multiline value={description} onChangeText={setDescription} placeholder="Jelaskan tugasnya..." placeholderTextColor="#6B7280" />

          <Text style={styles.label}>Kategori *</Text>
          <TextInput style={styles.input} value={category} onChangeText={setCategory} placeholder="Misal: Event, F&B, Admin" placeholderTextColor="#6B7280" />

          <Text style={styles.label}>Lokasi *</Text>
          <TextInput style={styles.input} value={location} onChangeText={setLocation} placeholder="Misal: Kupang, Remote" placeholderTextColor="#6B7280" />

          <Text style={styles.label}>Butuh Berapa Orang? (Kuota) *</Text>
          <TextInput style={styles.input} value={quota} onChangeText={setQuota} placeholder="Misal: 3" keyboardType="numeric" placeholderTextColor="#6B7280" />

          <Text style={styles.label}>Tanggal Mulai *</Text>
          <TouchableOpacity style={styles.input} onPress={() => setShowStartPicker(true)}>
            <Text style={{ color: "#FFFFFF" }}>{startDate.toLocaleDateString('id-ID')}</Text>
          </TouchableOpacity>
          {showStartPicker && (
            <DateTimePicker value={startDate} mode="date" minimumDate={new Date()} onChange={(e, d) => onChangeDate(e, d, "startDate")} />
          )}

          <Text style={styles.label}>Tanggal Selesai *</Text>
          <TouchableOpacity style={styles.input} onPress={() => setShowEndPicker(true)}>
            <Text style={{ color: "#FFFFFF" }}>{endDate.toLocaleDateString('id-ID')}</Text>
          </TouchableOpacity>
          {showEndPicker && (
            <DateTimePicker value={endDate} mode="date" minimumDate={startDate} onChange={(e, d) => onChangeDate(e, d, "endDate")} />
          )}

          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Jam Mulai *</Text>
              <TouchableOpacity style={styles.input} onPress={() => setShowStartTimePicker(true)}>
                <Text style={{ color: "#FFFFFF" }}>{startTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</Text>
              </TouchableOpacity>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Jam Selesai *</Text>
              <TouchableOpacity style={styles.input} onPress={() => setShowEndTimePicker(true)}>
                <Text style={{ color: "#FFFFFF" }}>{endTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</Text>
              </TouchableOpacity>
            </View>
          </View>
          {showStartTimePicker && (
            <DateTimePicker value={startTime} mode="time" is24Hour={true} onChange={(e, d) => onChangeDate(e, d, "startTime")} />
          )}
          {showEndTimePicker && (
            <DateTimePicker value={endTime} mode="time" is24Hour={true} onChange={(e, d) => onChangeDate(e, d, "endTime")} />
          )}

          <Text style={styles.label}>Zona Waktu *</Text>
          <View style={styles.timeZoneContainer}>
            {['WIB', 'WITA', 'WIT'].map((tz) => (
              <TouchableOpacity key={tz} style={[styles.tzButton, timeZone === tz && styles.tzActive]} onPress={() => setTimeZone(tz)}>
                <Text style={[styles.tzText, timeZone === tz && styles.tzTextActive]}>{tz}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Upah (Angka Saja) *</Text>
          <TextInput style={styles.input} value={payAmount} onChangeText={setPayAmount} placeholder="Misal: 150000" keyboardType="numeric" placeholderTextColor="#6B7280" />

          <Text style={styles.label}>Persyaratan (Opsional)</Text>
          <TextInput style={[styles.input, { height: 80 }]} multiline value={requirements} onChangeText={setRequirements} placeholder="Misal: Ramah, bisa Canva..." placeholderTextColor="#6B7280" />

          <TouchableOpacity style={styles.button} onPress={handleSubmit}>
            <Text style={styles.buttonText}>Kirim Lowongan 🚀</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, maxWidth: 600, width: "100%", alignSelf: "center", flexGrow: 1 },
  title: { fontSize: 24, fontWeight: "900", color: "#FFFFFF", marginBottom: 5 },
  subtitle: { fontSize: 14, color: "#10B981", marginBottom: 20 },
  formCard: { backgroundColor: "#112C21", padding: 20, borderRadius: 16, borderWidth: 1, borderColor: "#1F4434" },
  label: { fontSize: 14, fontWeight: "bold", color: "#D1D5DB", marginBottom: 5, marginTop: 10 },
  input: { backgroundColor: "#0A1F16", borderWidth: 1, borderColor: "#1F4434", color: "#FFFFFF", padding: 12, borderRadius: 8, marginBottom: 10, justifyContent: 'center' },
  
  timeZoneContainer: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  tzButton: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center', backgroundColor: "#0A1F16", borderWidth: 1, borderColor: "#1F4434" },
  tzActive: { backgroundColor: "#10B981", borderColor: "#10B981" },
  tzText: { color: "#9CA3AF", fontWeight: 'bold' },
  tzTextActive: { color: "#061A12" },

  button: { backgroundColor: "#10B981", padding: 16, borderRadius: 10, alignItems: "center", marginTop: 20, marginBottom: 20 },
  buttonText: { color: "#061A12", fontWeight: "900", fontSize: 16 },
});