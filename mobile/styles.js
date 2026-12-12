import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'space-evenly',
    },
    readout: {
        alignItems: 'center',
        minHeight: 230,
    },
    button: {
        paddingVertical: 20,
        paddingHorizontal: 40,
        borderRadius: 100,
        borderWidth: 4,
        borderColor: '#fff',
    },
    lastPoints: {
        color: '#fff',
        fontSize: 28,
        marginTop: 8,
        minHeight: 36,
    },
    detail: {
        color: '#fff',
        fontSize: 22,
        minHeight: 30,
    },
    buttonText: {
        color: '#fff',
        fontSize: 45,
    },
    score: {
        color: '#fff',
        fontSize: 60,
        margin: 20,
    },
    highScore: {
        color: '#fff',
        fontSize: 30,
    },
});

export default styles;
