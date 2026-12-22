import { View, StyleSheet, ViewStyle, } from "react-native";
import { Image } from "expo-image";
import { useRef, useEffect } from "react";
import { styles } from "@/styles/vinyl"
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";

type Props = {
    cover?: string;
    size: number; // lado da capa
    playing?: boolean;
};

export default function Record({ cover, size, playing = false}: Props) {
    const slide = useSharedValue(0);
    const rotation = useSharedValue(0);

    const offset = size / 2;
    const disc = size * 0.95;
    const rings = [0.88, 0.76, 0.64, 0.52];

    const coverShiftFactor = -0.25;
    const discShiftFactor = 0.7;

    {/** efeito de sair da capa do album */}
    useEffect(() => {
        slide.value = withTiming(playing ?  offset : 0, {
            duration: 500,
            easing: Easing.inOut(Easing.cubic),
        });
    }, [playing, size, slide]); 

    {/** efeito de vinil rodando */}
    useEffect(() => {

        if(playing){
            rotation.value = rotation.value % 360;
            
            rotation.value = withRepeat(
                withTiming(rotation.value + 360, {
                    duration: 10000,
                    easing: Easing.linear,
                }),
                -1,
                false,
            );
        } else {
            cancelAnimation(rotation)
        }
    }, [playing, rotation]);

    const discAnimationStyle = useAnimatedStyle((): ViewStyle => {
        return {
            transform: [
                {translateX: slide.value * discShiftFactor},
                {rotate: `${rotation.value}deg`}
            ]
        }
    });

    const coverAnimationStyle = useAnimatedStyle((): ViewStyle => {
        return {
            transform: [{translateX: slide.value * coverShiftFactor},],
        }
    })

    return (
        <View style={{ width: size, height: size, overflow:"visible" }}>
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
                    },
                    discAnimationStyle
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
            <Animated.View style={[styles.coverImage, { width: size, height: size }, coverAnimationStyle]}>
                {cover ? (
                <Image
                    source={cover}
                    style={{ width: size, height: size }}
                    contentFit="cover"
                    transition={300}
                />
                ) : null}
            </Animated.View>
        </View>

    );
}