import { AppUpdate, downloadAndInstallUpdate } from '@/services/updater';
import { CircularProgressIndicator, Host } from '@expo/ui/jetpack-compose';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { Screen, ScreenHeader } from '../components';

// NEXT: Migrate from notification to a banner in the home page.

export default function Update() {
    const { update } = useLocalSearchParams<{update: string}>(); 
    const updateData: AppUpdate | null = update ? JSON.parse(update) : null;
    const [downloadProgress, setDownloadProgress] = useState<number | null>(null);

    useEffect(() => {
        if (updateData) {
            downloadAndInstallUpdate(
                updateData as Parameters<typeof downloadAndInstallUpdate>[0],
                (progress) => {
                    setDownloadProgress(progress.totalBytesWritten / progress.totalBytesExpectedToWrite);
                    console.log(`Download progress: ${(progress.totalBytesWritten / progress.totalBytesExpectedToWrite * 100).toFixed(2)}%`);
                }
            );
        }
    }, [updateData])    

    return (
        <Screen>
            <ScreenHeader title="Updater" />
            <ScrollView contentContainerStyle={styles.body}>
                <Host>
                    <Text style={{color: 'white'}}>Updating...</Text>
                    {updateData && (
                        <Text style={{color: 'white'}}>Version: {updateData.version}</Text>
                    )}
                    <CircularProgressIndicator progress={downloadProgress ?? 0}  />
                </Host>
            </ScrollView>
        </Screen>
    )
}

const styles = {
    body: {
        padding: 16,
    }
}