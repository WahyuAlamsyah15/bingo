import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../firebase.js';
import { createInitialMarks, createNumberPool, generateCard } from './generateCard.js';
import { generateRoomCode } from './generateRoomCode.js';

export async function createUniqueRoom(playerId) {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const roomCode = generateRoomCode();
    const roomRef = doc(db, 'rooms', roomCode);
    const existing = await getDoc(roomRef);
    if (existing.exists()) continue;

    try {
      await setDoc(roomRef, {
        letters: ['B', 'I', 'N', 'G', 'O'],
        players: [{ id: playerId, ready: true }],
        cards: {
          [playerId]: generateCard(),
        },
        marks: {
          [playerId]: createInitialMarks(),
        },
        scores: {
          [playerId]: 0,
        },
        remainingNumbers: createNumberPool(),
        calledHistory: [],
        lastCalledNumber: null,
        currentTurn: playerId,
        status: 'waiting',
        winner: null,
        createdAt: serverTimestamp(),
      });

      return roomCode;
    } catch (error) {
      if (attempt === 7) throw error;
    }
  }

  throw new Error('Gagal membuat kode room unik.');
}
