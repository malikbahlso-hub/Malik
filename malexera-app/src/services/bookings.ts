import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { db } from "@/firebase/config";
import type { Booking } from "@/types";

const bookingsRef = collection(db, "bookings");

export function subscribeToUserBookings(userId: string, onChange: (bookings: Booking[]) => void) {
  const q = query(bookingsRef, where("userId", "==", userId), orderBy("date", "desc"));
  return onSnapshot(q, (snapshot) => {
    const bookings = snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    })) as Booking[];
    onChange(bookings);
  });
}

export async function createBooking(input: {
  userId: string;
  service: string;
  date: string;
  time: string;
  note?: string;
}) {
  await addDoc(bookingsRef, {
    ...input,
    status: "angefragt",
    createdAt: serverTimestamp(),
  });
}
