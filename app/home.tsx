import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Keyboard,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { signOut } from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { auth, db } from "../src/config/firebase";
import { useRouter } from "expo-router";
import { Task } from "../src/types";

export default function HomeScreen() {
  const router = useRouter();
  const user = auth.currentUser;

  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"todo" | "completed">("todo");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "tasks"), where("userId", "==", user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      let list = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Task[];

      list.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return (
          new Date(a.dueDate || 0).getTime() -
          new Date(b.dueDate || 0).getTime()
        );
      });
      setTasks(list);
    });
    return unsubscribe;
  }, []);

  const addTask = async () => {
    if (!task.trim()) return Alert.alert("Error", "Task cannot be empty");
    if (!user) return;

    await addDoc(collection(db, "tasks"), {
      title: task.trim(),
      userId: user.uid,
      createdAt: new Date(),
      completed: false,
      dueDate: date.toISOString(),
    });
    setTask("");
    setDate(new Date());
  };

  const toggleComplete = async (item: Task) => {
    await updateDoc(doc(db, "tasks", item.id), {
      completed: !item.completed,
    });
  };

  const confirmDelete = (id: string) => {
    setTaskToDelete(id);
    setShowDeleteModal(true);
  };

  const deleteTask = async () => {
    if (!taskToDelete) return;
    await deleteDoc(doc(db, "tasks", taskToDelete));
    setShowDeleteModal(false);
    setTaskToDelete(null);
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setTaskToDelete(null);
  };

  const logout = async () => {
    await signOut(auth);
    router.replace("/");
    setShowLogoutModal(false);
  };

  const filteredTasks = tasks
    .filter((item) => (filter === "todo" ? !item.completed : item.completed))
    .filter((item) =>
      item.title.toLowerCase().includes(search.toLowerCase())
    );

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.title}>My Tasks</Text>
          <Text style={styles.email}>👤 {user?.email}</Text>
        </View>

        {/* SEARCH */}
        <View style={styles.searchContainer}>
          <TextInput
            placeholder="Search tasks..."
            placeholderTextColor="#c38a9e"
            value={search}
            onChangeText={setSearch}
            style={styles.searchInput}
            returnKeyType="done"
          />
        </View>

        {/* FILTER TABS */}
        <View style={styles.tabContainer}>
          {["todo", "completed"].map((mode) => (
            <TouchableOpacity
              key={mode}
              style={[styles.tab, filter === mode && styles.activeTab]}
              onPress={() => setFilter(mode as "todo" | "completed")}
            >
              <Text
                style={[styles.tabText, filter === mode && styles.activeTabText]}
              >
                {mode === "todo" ? "To Do" : "Completed"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* TASK LIST */}
        {filteredTasks.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              {search
                ? "No matching tasks found 💭"
                : filter === "todo"
                ? "No pending tasks yet.\nAdd one to get started!"
                : "No completed tasks yet."}
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredTasks}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <View
                style={[
                  styles.taskCard,
                  item.completed && styles.taskCardCompleted,
                ]}
              >
                <TouchableOpacity
                  style={styles.checkboxContainer}
                  onPress={() => toggleComplete(item)}
                >
                  <View
                    style={[
                      styles.checkbox,
                      item.completed && styles.checkboxChecked,
                    ]}
                  />
                </TouchableOpacity>

                <View style={styles.taskInfo}>
                  <Text
                    style={[
                      styles.taskTitle,
                      item.completed && styles.completedTitle,
                    ]}
                  >
                    {item.title}
                  </Text>
                  <Text style={styles.dueDate}>
                    Due {new Date(item.dueDate || "").toLocaleDateString()}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => confirmDelete(item.id)}
                  style={styles.deleteButton}
                >
                  <Text style={styles.deleteIcon}>🗑</Text>
                </TouchableOpacity>
              </View>
            )}
          />
        )}

        {/* LOGOUT BUTTON */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={() => setShowLogoutModal(true)}
        >
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        {/* FAB */}
        <TouchableOpacity
          style={styles.fab}
          onPress={() => setShowAddModal(true)}
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>

        {/* ADD TASK MODAL */}
        <Modal visible={showAddModal} transparent animationType="slide">
          <TouchableWithoutFeedback onPress={() => setShowAddModal(false)}>
            <View style={styles.modalOverlay}>
              <TouchableWithoutFeedback>
                <View style={styles.modalContent}>
                  <Text style={styles.modalTitle}>New Task</Text>

                  <TextInput
                    placeholder="What needs to be done?"
                    value={task}
                    onChangeText={setTask}
                    style={styles.input}
                  />

                  <TouchableOpacity
                    style={styles.dateButton}
                    onPress={() => setShowPicker(true)}
                  >
                    <Text style={styles.dateText}>
                      📅 Due: {date.toDateString()}
                    </Text>
                  </TouchableOpacity>

                  {showPicker && (
                    <DateTimePicker
                      value={date}
                      mode="date"
                      display="default"
                      onChange={(e, selectedDate) => {
                        setShowPicker(Platform.OS === "ios");
                        if (selectedDate) setDate(selectedDate);
                      }}
                    />
                  )}

                  <View style={styles.modalActions}>
                    <TouchableOpacity
                      style={styles.cancelButton}
                      onPress={() => {
                        setShowAddModal(false);
                        setTask("");
                      }}
                    >
                      <Text style={styles.cancelText}>Cancel</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.addButton}
                      onPress={async () => {
                        await addTask();
                        setShowAddModal(false);
                      }}
                    >
                      <Text style={styles.addButtonText}>Create Task</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>

        {/* DELETE CONFIRMATION MODAL */}
        <Modal visible={showDeleteModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.deleteModalContent}>
              <Text style={styles.deleteModalTitle}>Delete Task</Text>
              <Text style={styles.deleteModalMessage}>
                Are you sure you want to delete this task?{"\n"}This action cannot
                be undone.
              </Text>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={cancelDelete}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.addButton, { backgroundColor: "#e05a7e" }]}
                  onPress={deleteTask}
                >
                  <Text style={styles.addButtonText}>Yes, Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* LOGOUT CONFIRMATION MODAL (same style as delete) */}
        <Modal visible={showLogoutModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.deleteModalContent}>
              <Text style={styles.deleteModalTitle}>Logout</Text>
              <Text style={styles.deleteModalMessage}>
                Are you sure you want to log out?
              </Text>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setShowLogoutModal(false)}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.addButton, { backgroundColor: "#e05a7e" }]}
                  onPress={logout}
                >
                  <Text style={styles.addButtonText}>Yes, Logout</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff0f5",
    padding: 20,
  },
  header: {
    paddingVertical: 20,
    paddingHorizontal: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#c0266e",
    marginBottom: 4,
  },
  email: {
    fontSize: 13,
    color: "#9f1239",
  },
  searchContainer: {
    marginBottom: 12,
  },
  searchInput: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontSize: 16,
    color: "#831843",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#fce7f3",
    borderRadius: 16,
    padding: 4,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 12,
  },
  activeTab: {
    backgroundColor: "#db2777",
    shadowColor: "#831843",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  tabText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#9f1239",
  },
  activeTabText: {
    color: "#ffffff",
  },
  listContent: {
    paddingBottom: 120,
  },
  taskCard: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 18,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#f8a5c2",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: "#fce7f3",
  },
  taskCardCompleted: {
    opacity: 0.85,
    borderColor: "#f9a8d4",
  },
  checkboxContainer: {
    marginRight: 14,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2.5,
    borderColor: "#db2777",
  },
  checkboxChecked: {
    backgroundColor: "#db2777",
    borderColor: "#db2777",
  },
  taskInfo: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16.5,
    fontWeight: "600",
    color: "#831843",
    marginBottom: 3,
  },
  completedTitle: {
    textDecorationLine: "line-through",
    color: "#9f1239",
  },
  dueDate: {
    fontSize: 12.5,
    color: "#e11d48",
  },
  deleteButton: {
    padding: 8,
  },
  deleteIcon: {
    fontSize: 20,
    color: "#e11d48",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: "#c0266e",
    textAlign: "center",
    lineHeight: 24,
  },
  logoutButton: {
    backgroundColor: "#ffffff",
    paddingVertical: 13,
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#fce7f3",
    marginTop: 8,
    marginBottom: 20,
  },
  logoutText: {
    color: "#831843",
    fontWeight: "700",
    fontSize: 15,
  },
  fab: {
    position: "absolute",
    right: 24,
    bottom: 100,
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: "#db2777",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#831843",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  fabText: {
    color: "#fff",
    fontSize: 34,
    fontWeight: "300",
    marginTop: -4,
  },

  /* MODALS */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    padding: 24,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  deleteModalContent: {
    backgroundColor: "#fff",
    margin: 20,
    padding: 24,
    borderRadius: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#831843",
    marginBottom: 18,
  },
  deleteModalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#831843",
    marginBottom: 8,
    textAlign: "center",
  },
  deleteModalMessage: {
    fontSize: 15.5,
    color: "#9f1239",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },
  input: {
    backgroundColor: "#fff0f5",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontSize: 16,
    color: "#831843",
    marginBottom: 16,
  },
  dateButton: {
    backgroundColor: "#fff0f5",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  dateText: {
    color: "#c0266e",
    fontSize: 16,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: "#fce7f3",
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
  },
  cancelText: {
    color: "#db2777",
    fontWeight: "700",
    fontSize: 15.5,
  },
  addButton: {
    flex: 1,
    backgroundColor: "#db2777",
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
  },
  addButtonText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15.5,
  },
});