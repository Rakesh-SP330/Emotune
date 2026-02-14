import { db } from '../firebaseConfig';
import { collection, addDoc, query, where, orderBy, limit, getDocs, Timestamp } from 'firebase/firestore';

export interface EmotionRecord {
    id?: string;
    emotion: string;
    confidence: number;
    timestamp: any;
    quote: string;
}

export const saveEmotion = async (userId: string, emotion: string, confidence: number, quote: string) => {
    try {
        await addDoc(collection(db, 'users', userId, 'history'), {
            emotion,
            confidence,
            quote,
            timestamp: Timestamp.now()
        });
    } catch (error) {
        console.error("Error saving emotion history:", error);
        throw error;
    }
};

export const getHistory = async (userId: string): Promise<EmotionRecord[]> => {
    try {
        const historyRef = collection(db, 'users', userId, 'history');
        const q = query(historyRef, orderBy('timestamp', 'desc'), limit(50));

        const querySnapshot = await getDocs(q);
        const history: EmotionRecord[] = [];

        querySnapshot.forEach((doc) => {
            history.push({ id: doc.id, ...doc.data() } as EmotionRecord);
        });

        // Return reversed array so the chart shows oldest -> newest (left -> right)
        return history.reverse();
    } catch (error) {
        console.error("Error fetching history:", error);
        return [];
    }
};
