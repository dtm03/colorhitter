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
        backgroundColor: "lightgrey",
        borderWidth: 4,
    },
    lastPoints: {
        fontSize: 28,
        marginTop: 8,
        minHeight: 36,
    },
    detail: {
        fontSize: 22,
        minHeight: 30,
    },
    buttonText: {
        color: "white",
        fontSize: 45,
    },
    score: {
        color: "white",
        fontSize: 60,
        margin: 20,
    },
    highScore: {
        color: "white",
        fontSize: 30,
    },
});

export default styles;