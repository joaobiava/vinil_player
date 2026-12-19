import { View, StyleSheet, } from "react-native";
import { Image } from "expo-image";
import { Animated, Easing, } from "react-native";
import { useRef, useEffect } from "react";

type Props = {
    cover?: string;
    size: number; // lado da capa
    playing?: boolean;
};

export default function Record({ cover, size, playing = false}: Props) {
    const slide = useRef(new Animated.Value(0)).current;
    const spinAnimation = useRef(new Animated.Value(0)).current;
    const currentRotation = useRef(0); 

    const offset = size / 3;
    const disc = size * 0.95;
    const rings = [0.88, 0.76, 0.64, 0.52];

    {/** efeito de sair da capa do album */}
    useEffect(() => {
        Animated.timing(slide, {
            toValue: playing ? 1 : 0,
            duration: 500,
            easing: Easing.inOut(Easing.cubic),
            useNativeDriver: true,
        }).start();

        if(playing){
        spinAnimation.setValue(currentRotation.current % 1);

        Animated.loop(
            Animated.timing(spinAnimation, {
                toValue: (currentRotation.current % 1) + 1,
                duration: 10000,
                easing: Easing.linear,
                useNativeDriver: true,
            })
        ).start()
    } else {
        spinAnimation.stopAnimation((value) => {
            currentRotation.current = value;
        });
    }
    }, [playing, slide, spinAnimation]); 

    const translateX = slide.interpolate({
        inputRange: [0, 1],
        outputRange: [0, size / 2],
    });

    const rotate = spinAnimation.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg']
    })


    return (
        <View style={{ width: size + offset, height: size }}>
            {/* disco de vinil */}
            <Animated.View 
                style={[
                    styles.record, 
                    {
                        width: disc,
                        height: disc,
                        borderRadius: disc / 2,
                        left: (size - disc) / 2,
                        top: (size - disc) / 2,
                        transform: [{translateX}, {rotate}],
                    }
                ]}
            >

                {rings.map((f) => (
                    <View 
                        key={f}
                        style={[
                            styles.ring,
                            {width: disc * f, height: disc * f, borderRadius: (disc * f) / 2}
                             
                        ]}
                    />
                ))}

                <View style={{
                    width: disc * 0.34,
                    height: disc * 0.34,
                    borderRadius: disc * 0.17,
                    overflow: "hidden",
                    backgroundColor: "#f5a623"
                }}>
                    {cover ? (
                        <Image 
                        source={cover} 
                            style={{
                                width: "100%",
                                height: "100%",
                            }} 
                        contentFit="cover"/>
                    ) : null}
                </View>

                {/* furo no centro do disco */}
                <View style={{
                    position: "absolute",
                    width: disc * 0.05,
                    height: disc * 0.05,
                    borderRadius: disc * 0.025,
                    backgroundColor: "#121212"
                }}/>
            </Animated.View>
            {/* Capa */}
            <View style={[styles.coverImage, { width: size, height: size }]}>
                {cover ? (
                <Image
                    source={cover}
                    style={{ width: size, height: size }}
                    contentFit="cover"
                    transition={300}
                />
                ) : null}
            </View>
        </View>

    );
}

const styles = StyleSheet.create({
    coverImage: {
        position: "absolute",
        left: 0,
        top: 0,
        borderRadius: 12,
        overflow: "hidden",
        backgroundColor: "#1e1e1e",
        elevation: 14,
        shadowColor: "#000",
        shadowOpacity: 0.5,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 8 },
    },
    record: {
        position: "absolute",
        backgroundColor: "#0d0d0d",
        borderWidth: 2,
        borderColor: "#262626",
        justifyContent: "center",
        alignItems: "center"
    },
    ring: {
        position: "absolute",
        borderWidth: 1,
        borderColor: "#2a2a2a"
    },
});