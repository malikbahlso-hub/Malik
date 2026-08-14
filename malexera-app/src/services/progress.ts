import { collection, onSnapshot, orderBy, query, where } from "firebase/firestore";
import { db } from "@/firebase/config";
import type { ProgressEntry } from "@/types";

const progressRef = collection(db, "progress");

export function subscribeToUserProgress(
  userId: string,
  onChange: (entries: ProgressEntry[]) => void,
) {
  const q = query(progressRef, where("userId", "==", userId), orderBy("updatedAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const entries = snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    })) as ProgressEntry[];
    onChange(entries);
  });
}
