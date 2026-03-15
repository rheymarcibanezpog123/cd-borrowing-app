import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  Button,
  TextInput,
  StyleSheet,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const PENALTY_RATE = 2;

export default function HomeScreen() {

  
  const [inventory, setInventory] = useState([
    { id: "1", title: "Thriller", artist: "Michael Jackson", copies: 3 },
    { id: "2", title: "Back in Black", artist: "AC/DC", copies: 2 },
    { id: "3", title: "21", artist: "Adele", copies: 4 },
  ]);

  const [borrowed, setBorrowed] = useState<any[]>([]);
  const [borrowerName, setBorrowerName] = useState("");
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalBorrowed, setTotalBorrowed] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    saveData();
  }, [inventory, borrowed, totalIncome, totalBorrowed]);

  
  const loadData = async () => {
    const data = await AsyncStorage.getItem("cdData");
    if (data) {
      const parsed = JSON.parse(data);
      setInventory(parsed.inventory);
      setBorrowed(parsed.borrowed);
      setTotalIncome(parsed.totalIncome);
      setTotalBorrowed(parsed.totalBorrowed);
    }
  };

  
  const saveData = async () => {
    const data = {
      inventory,
      borrowed,
      totalIncome,
      totalBorrowed,
    };
    await AsyncStorage.setItem("cdData", JSON.stringify(data));
  };

  
  const borrowCD = (cd: any) => {

  if (cd.copies === 0) {
    Alert.alert("CD not available");
    return;
  }

  if (!borrowerName) {
    Alert.alert("Enter borrower name");
    return;
  }

  const today = new Date();
  const due = new Date();
  due.setDate(today.getDate() + 7);

  const record = {
    id: Date.now().toString(),
    title: cd.title,
    borrower: borrowerName,
    borrowDate: today.toDateString(),
    dueDate: due.toDateString(),
    penalty: 0   
  };

  setBorrowed([...borrowed, record]);
  setTotalBorrowed(totalBorrowed + 1);

  const updatedInventory = inventory.map((item) =>
    item.id === cd.id ? { ...item, copies: item.copies - 1 } : item
  );

  setInventory(updatedInventory);
  setBorrowerName("");
};
  
  const returnCD = (item: any) => {

    const today = new Date();
    const due = new Date(item.dueDate);

    let penalty = 0;

    if (today > due) {
      const diff = Math.ceil(
        (today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24)
      );
      penalty = diff * PENALTY_RATE;
    }

    setTotalIncome(totalIncome + penalty);

    const updatedBorrowed = borrowed.filter((b) => b.id !== item.id);
    setBorrowed(updatedBorrowed);

    const updatedInventory = inventory.map((cd) =>
      cd.title === item.title ? { ...cd, copies: cd.copies + 1 } : cd
    );

    setInventory(updatedInventory);

    Alert.alert("Returned", `Penalty: PHP ${penalty}`);
  };

  
  const calculatePenalty = (item: any) => {
    const today = new Date();
    const due = new Date(item.dueDate);

    if (today <= due) return 0;

    const diff = Math.ceil(
      (today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24)
    );

    return diff * PENALTY_RATE;
  };

  return (
    <View style={styles.container}>

      <Text style={styles.header}>CD Borrowing System</Text>

      <TextInput
        placeholder="Borrower Name"
        value={borrowerName}
        onChangeText={setBorrowerName}
        style={styles.input}
      />

      
      <Text style={styles.section}>Available CDs</Text>

      <FlatList
        data={inventory}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.availableCard}>
            <Text>
              {item.title} - {item.artist}
            </Text>
            <Text>Copies: {item.copies}</Text>
            <Button title="Borrow CD" onPress={() => borrowCD(item)} />
          </View>
        )}
      />

     
      <Text style={styles.section}>Borrowed CDs</Text>

<FlatList
  data={borrowed}
  keyExtractor={(item) => item.id}
  renderItem={({ item }) => (
    <View style={styles.borrowedCard}>
      <Text>{item.title}</Text>
      <Text>Borrower: {item.borrower}</Text>
      <Text>Borrow Date: {item.borrowDate}</Text>
      <Text>Due Date: {item.dueDate}</Text>
      <Text style={{ color: calculatePenalty(item) > 0 ? 'red' : 'black' }}>
        Penalty: PHP {calculatePenalty(item)}
      </Text>
      <Button title="Return CD" onPress={() => returnCD(item)} />
    </View>
  )}
      />

      
      <View style={styles.summary}>
        <Text>Total Income: PHP {totalIncome}</Text>
        <Text>Total Borrowed CDs: {totalBorrowed}</Text>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    marginTop: 40,
  },

  header: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 10,
  },

  section: {
    fontSize: 18,
    marginTop: 20,
    marginBottom: 10,
  },

  availableCard: {
    backgroundColor: "#e8f4ff",
    padding: 10,
    marginBottom: 10,
    borderRadius: 6,
  },

  borrowedCard: {
    backgroundColor: "#ffe8e8",
    padding: 10,
    marginBottom: 10,
    borderRadius: 6,
  },

  input: {
    borderWidth: 1,
    padding: 8,
    marginBottom: 10,
    borderRadius: 5,
  },

  summary: {
    marginTop: 20,
    padding: 10,
    backgroundColor: "#ddd",
    borderRadius: 6,
  },
});