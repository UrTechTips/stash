import { useUpdate } from "@/app-state/UpdateProvider";
import { Card } from "@/components/forms";
import { useTheme } from "@/theme/ThemeProvider";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text } from "react-native";

export function UpdateNotification() {
    const router = useRouter();
    const { colors } = useTheme();
    const { update } = useUpdate();
    const version = update?.version ?? "unknown";

    if (!update) {
        return null;
    };

    return (
        <Pressable
            onPress={() => router.push('/update')}
            style={{ marginHorizontal: 20, marginVertical: 8 }}
        >
            <Card style={{ backgroundColor: 'transparent', borderColor: colors.primary, borderWidth: 2, gap: 2 }}>
                <Text style={[styles.header, { color: colors.primary }]}>
                    Update available
                </Text>
                <Text style={[styles.info, { color: colors.textPrimary }]}>
                    Version {version}. Tap to update
                </Text>
            </Card>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    header: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 2,
    },
    info: {
        fontSize: 14,
        lineHeight: 18,
        includeFontPadding: false,
    },
});