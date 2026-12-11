import AsyncStorage from '@react-native-async-storage/async-storage';

export async function readHighscore() {
    const stored = await AsyncStorage.getItem('highscore');
    const value = parseInt(stored, 10);
    return Number.isFinite(value) ? value : 0;
}

export async function writeHighscore(value) {
    await AsyncStorage.setItem('highscore', String(value));
}
