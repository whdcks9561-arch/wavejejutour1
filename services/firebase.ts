import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";

// 사용자가 제공한 Firebase 설정 정보 (정확한 값으로 업데이트됨)
const firebaseConfig = {
  apiKey: "AIzaSyDzQLbM4ODbTR8_GX3o0jsovjbTQrnHFCQ",
  authDomain: "knew-e5e50.firebaseapp.com",
  projectId: "knew-e5e50",
  storageBucket: "knew-e5e50.appspot.com",
  messagingSenderId: "933872408796",
  appId: "1:933872408796:web:01aa0d0abb676a33837c19",
  measurementId: "G-81WBL341QH"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Collection and Document ID constants
const COLLECTION_NAME = "app_data";
const DOCUMENT_ID = "jeju_tour_data";

export interface TourData {
  csvContent: string;
  updatedAt: string;
}

/**
 * Saves the parsed CSV data to Firestore.
 * This will overwrite existing data, effectively updating the database for all users.
 */
export const saveExcelData = async (csvContent: string): Promise<void> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, DOCUMENT_ID);
    await setDoc(docRef, {
      csvContent,
      updatedAt: new Date().toISOString()
    });
    console.log("Document successfully written!");
  } catch (error) {
    console.error("Error writing document: ", error);
    throw error;
  }
};

/**
 * Retrieves the CSV data from Firestore.
 */
export const getExcelData = async (): Promise<string | null> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, DOCUMENT_ID);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data() as TourData;
      return data.csvContent;
    } else {
      console.log("No such document!");
      return null;
    }
  } catch (error) {
    console.error("Error getting document:", error);
    // If config is wrong or permission denied, throw error
    throw error;
  }
};