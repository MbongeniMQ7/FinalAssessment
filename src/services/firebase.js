import { initializeApp } from "firebase/app";
import { getFirestore, collection, doc, setDoc, getDoc, updateDoc, addDoc, query, onSnapshot, orderBy, serverTimestamp } from "firebase/firestore";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getStorage } from "firebase/storage";
import AsyncStorage from "@react-native-async-storage/async-storage";


const firebaseConfig = {
  apiKey: "AIzaSyB90elVn6vefkJVkVlmddE62CEO24rL9u0",
  authDomain: "homeaffairsapp-d246d.firebaseapp.com",
  projectId: "homeaffairsapp-d246d",
  storageBucket: "homeaffairsapp-d246d.firebasestorage.app",
  messagingSenderId: "1067965480578",
  appId: "1:1067965480578:web:085953bd31afbeb9ddfe9b",
  measurementId: "G-H59LD21S2W",
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);
export const storage = getStorage(app);


export const createUserProfile = async (uid, userData) => {
  try {
    const userRef = doc(db, "users", uid);
    await setDoc(userRef, {
      uid,
      name: userData.name || "",
      email: userData.email || "",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    console.log("User profile created successfully");
    return { success: true };
  } catch (error) {
    console.error("Error creating user profile:", error);
    return { success: false, error: error.message };
  }
};


export const getUserProfile = async (uid) => {
  try {
    const userRef = doc(db, "users", uid);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      return { success: true, data: userSnap.data() };
    } else {
      return { success: false, error: "User profile not found" };
    }
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return { success: false, error: error.message };
  }
};


export const updateUserProfile = async (uid, updates) => {
  try {
    const userRef = doc(db, "users", uid);
    await updateDoc(userRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    console.log("User profile updated successfully");
    return { success: true };
  } catch (error) {
    console.error("Error updating user profile:", error);
    return { success: false, error: error.message };
  }
};


export const saveBooking = async (uid, bookingData) => {
  try {
    const bookingsRef = collection(db, "users", uid, "bookings");
    const docRef = await addDoc(bookingsRef, {
      ...bookingData,
      createdAt: serverTimestamp(),
    });
    console.log("Booking saved with ID:", docRef.id);
    return { success: true, bookingId: docRef.id };
  } catch (error) {
    console.error("Error saving booking:", error);
    return { success: false, error: error.message };
  }
};


export const subscribeToUserBookings = (uid, callback) => {
  try {
    const bookingsRef = collection(db, "users", uid, "bookings");
    const q = query(bookingsRef, orderBy("createdAt", "desc"));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const bookings = [];
      snapshot.forEach((doc) => {
        bookings.push({ id: doc.id, ...doc.data() });
      });
      callback({ success: true, bookings });
    }, (error) => {
      console.error("Error in bookings listener:", error);
      callback({ success: false, error: error.message });
    });
    
    return unsubscribe;
  } catch (error) {
    console.error("Error subscribing to bookings:", error);
    return null;
  }
};


export const addHotelReview = async (hotelId, reviewData) => {
  try {
    const reviewsRef = collection(db, "hotels", hotelId, "reviews");
    const docRef = await addDoc(reviewsRef, {
      ...reviewData,
      createdAt: serverTimestamp(),
    });
    console.log("Review added with ID:", docRef.id);
    return { success: true, reviewId: docRef.id };
  } catch (error) {
    console.error("Error adding review:", error);
    return { success: false, error: error.message };
  }
};


export const subscribeToHotelReviews = (hotelId, callback) => {
  try {
    const reviewsRef = collection(db, "hotels", hotelId, "reviews");
    const q = query(reviewsRef, orderBy("createdAt", "desc"));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reviews = [];
      snapshot.forEach((doc) => {
        reviews.push({ id: doc.id, ...doc.data() });
      });
      callback({ success: true, reviews });
    }, (error) => {
      console.error("Error in reviews listener:", error);
      callback({ success: false, error: error.message });
    });
    
    return unsubscribe;
  } catch (error) {
    console.error("Error subscribing to reviews:", error);
    return null;
  }
};
