import React, { useState, useMemo, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { useHabits, Habit } from "../hooks/useHabits";
import HabitModal from "../components/HabitModal";
import { API_ENDPOINTS } from "../config/api";

const HabitListScreen = () => {
  const {
    habits,
    loading,
    error,
    loadHabits,
    addHabit,
    updateHabit,
    toggleDoneToday,
    deleteHabit,
    searchHabits,
    importHabits,
  } = useHabits();

  const [searchText, setSearchText] = useState("");
  const [showActiveOnly, setShowActiveOnly] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [importLoading, setImportLoading] = useState(false);

  // Filter habits dựa trên search và active filter
  const filteredHabits = useMemo(() => {
    let filtered = habits;

    if (searchText.trim()) {
      filtered = filtered.filter((habit) =>
        habit.title.toLowerCase().includes(searchText.toLowerCase())
      );
    }

    if (showActiveOnly) {
      filtered = filtered.filter((habit) => habit.active === 1);
    }

    return filtered;
  }, [habits, searchText, showActiveOnly]);

  // Handle search với debounce
  const handleSearch = useCallback((text: string) => {
    setSearchText(text);
  }, []);

  // Handle add habit
  const handleAddHabit = useCallback(
    async (title: string, description: string) => {
      const success = await addHabit(title, description);
      if (success) {
        setModalVisible(false);
      }
    },
    [addHabit]
  );

  // Handle edit habit
  const handleEditHabit = useCallback(
    async (title: string, description: string) => {
      if (editingHabit) {
        const success = await updateHabit(editingHabit.id, title, description);
        if (success) {
          setModalVisible(false);
          setEditingHabit(null);
        }
      }
    },
    [editingHabit, updateHabit]
  );

  // Handle delete habit
  const handleDeleteHabit = useCallback(
    (habit: Habit) => {
      Alert.alert(
        "Xác nhận xóa",
        `Bạn có chắc chắn muốn xóa thói quen "${habit.title}"?`,
        [
          { text: "Hủy", style: "cancel" },
          {
            text: "Xóa",
            style: "destructive",
            onPress: async () => {
              await deleteHabit(habit.id);
            },
          },
        ]
      );
    },
    [deleteHabit]
  );

  // Handle import from API
  const handleImportFromAPI = useCallback(async () => {
    setImportLoading(true);
    try {
      // Tạo AbortController cho timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 giây timeout

      const response = await fetch(API_ENDPOINTS.HABITS, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(
          `HTTP ${response.status}: Không thể tải dữ liệu từ API`
        );
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Dữ liệu từ API không hợp lệ");
      }

      const result = await importHabits(data);
      Alert.alert(
        "Import thành công",
        `Đã thêm ${result.added} thói quen mới. Bỏ qua ${result.skipped} thói quen trùng lặp.`
      );
    } catch (err: any) {
      let errorMessage = "Không thể import từ API.";

      if (
        err.name === "AbortError" ||
        err.message.includes("Network request failed")
      ) {
        errorMessage =
          `Lỗi kết nối:\n\n` +
          `1. Kiểm tra server đã chạy chưa (npm start trong thư mục server)\n` +
          `2. Nếu test trên thiết bị thật, thay "localhost" bằng IP máy tính trong config/api.ts\n` +
          `3. Đảm bảo điện thoại và máy tính cùng mạng WiFi\n` +
          `4. Kiểm tra firewall không chặn port 5000`;
      } else {
        errorMessage = err.message || errorMessage;
      }

      Alert.alert("Lỗi", errorMessage);
      console.error("Import API Error:", err);
    } finally {
      setImportLoading(false);
    }
  }, [importHabits]);

  // Render habit item
  const renderHabitItem = useCallback(
    ({ item }: { item: Habit }) => {
      return (
        <TouchableOpacity
          style={[
            styles.habitItem,
            item.done_today === 1 && styles.habitItemDone,
          ]}
          onPress={() => toggleDoneToday(item.id)}
          onLongPress={() => {
            setEditingHabit(item);
            setModalVisible(true);
          }}
        >
          <View style={styles.habitContent}>
            <View style={styles.habitHeader}>
              <Text
                style={[
                  styles.habitTitle,
                  item.done_today === 1 && styles.habitTitleDone,
                ]}
              >
                {item.title}
              </Text>
              {item.done_today === 1 && (
                <View style={styles.checkmark}>
                  <Text style={styles.checkmarkText}>✓</Text>
                </View>
              )}
            </View>
            {item.description && (
              <Text style={styles.habitDescription}>{item.description}</Text>
            )}
            <View style={styles.habitFooter}>
              <Text style={styles.habitStatus}>
                {item.done_today === 1
                  ? "Đã hoàn thành hôm nay"
                  : "Chưa hoàn thành"}
              </Text>
              {item.active === 0 && (
                <Text style={styles.inactiveBadge}>Không hoạt động</Text>
              )}
            </View>
          </View>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeleteHabit(item)}
          >
            <Text style={styles.deleteButtonText}>×</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      );
    },
    [toggleDoneToday, handleDeleteHabit]
  );

  // Empty state
  const renderEmptyState = useCallback(() => {
    if (loading) {
      return (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color="#4A90E2" />
          <Text style={styles.emptyText}>Đang tải...</Text>
        </View>
      );
    }

    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>📝</Text>
        <Text style={styles.emptyText}>
          {searchText || showActiveOnly
            ? "Không tìm thấy thói quen nào"
            : "Chưa có thói quen nào, hãy thêm một thói quen mới!"}
        </Text>
      </View>
    );
  }, [loading, searchText, showActiveOnly]);

  return (
    <View style={styles.container}>
      {/* Search và Filter */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm kiếm thói quen..."
          value={searchText}
          onChangeText={handleSearch}
          placeholderTextColor="#999"
        />
        <TouchableOpacity
          style={[
            styles.filterButton,
            showActiveOnly && styles.filterButtonActive,
          ]}
          onPress={() => setShowActiveOnly(!showActiveOnly)}
          disabled={loading}
        >
          <Text
            style={[
              styles.filterButtonText,
              showActiveOnly && styles.filterButtonTextActive,
            ]}
          >
            {showActiveOnly ? "Chỉ active" : "Tất cả"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Import Button */}
      <TouchableOpacity
        style={[
          styles.importButton,
          (loading || importLoading) && styles.buttonDisabled,
        ]}
        onPress={handleImportFromAPI}
        disabled={loading || importLoading}
      >
        <Text style={styles.importButtonText}>
          {importLoading ? "Đang import..." : "Import từ API"}
        </Text>
      </TouchableOpacity>

      {/* List */}
      <FlatList
        data={filteredHabits}
        renderItem={renderHabitItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={
          filteredHabits.length === 0 ? styles.emptyList : styles.list
        }
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={loadHabits} />
        }
      />

      {/* Add Button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => {
          setEditingHabit(null);
          setModalVisible(true);
        }}
        disabled={loading}
      >
        <Text style={styles.addButtonText}>+</Text>
      </TouchableOpacity>

      {/* Modal */}
      <HabitModal
        visible={modalVisible}
        habit={editingHabit}
        onClose={() => {
          setModalVisible(false);
          setEditingHabit(null);
        }}
        onSave={editingHabit ? handleEditHabit : handleAddHabit}
      />

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  searchContainer: {
    flexDirection: "row",
    padding: 16,
    gap: 8,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  searchInput: {
    flex: 1,
    height: 40,
    backgroundColor: "#F5F5F5",
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    color: "#333",
  },
  filterButton: {
    paddingHorizontal: 16,
    height: 40,
    backgroundColor: "#E0E0E0",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  filterButtonActive: {
    backgroundColor: "#4A90E2",
  },
  filterButtonText: {
    color: "#333",
    fontSize: 14,
    fontWeight: "500",
  },
  filterButtonTextActive: {
    color: "#fff",
  },
  importButton: {
    margin: 16,
    padding: 12,
    backgroundColor: "#4A90E2",
    borderRadius: 8,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  importButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  list: {
    padding: 16,
  },
  emptyList: {
    flex: 1,
  },
  habitItem: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  habitItemDone: {
    backgroundColor: "#E8F5E9",
    borderLeftWidth: 4,
    borderLeftColor: "#4CAF50",
  },
  habitContent: {
    flex: 1,
  },
  habitHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  habitTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    flex: 1,
  },
  habitTitleDone: {
    textDecorationLine: "line-through",
    color: "#666",
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#4CAF50",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  checkmarkText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  habitDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  habitFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  habitStatus: {
    fontSize: 12,
    color: "#999",
  },
  inactiveBadge: {
    fontSize: 12,
    color: "#FF9800",
    fontWeight: "500",
  },
  deleteButton: {
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  deleteButtonText: {
    fontSize: 24,
    color: "#F44336",
    fontWeight: "bold",
  },
  addButton: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#4A90E2",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  addButtonText: {
    fontSize: 32,
    color: "#fff",
    fontWeight: "300",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    color: "#999",
    textAlign: "center",
  },
  errorContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: "#F44336",
    padding: 12,
  },
  errorText: {
    color: "#fff",
    fontSize: 14,
    textAlign: "center",
  },
});

export default HabitListScreen;
