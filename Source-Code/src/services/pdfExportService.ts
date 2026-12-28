import { Platform } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export interface PdfExportResult {
  ok: boolean;
  message: string;
}

export async function exportReportAsPdf(
  html: string,
  fileNameHint: string
): Promise<PdfExportResult> {
  try {
    if (Platform.OS === 'web') {
      await Print.printAsync({ html });
      return {
        ok: true,
        message: 'Opened print / Save as PDF dialog.',
      };
    }

    const { uri } = await Print.printToFileAsync({ html });
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: `Export ${fileNameHint}`,
        UTI: 'com.adobe.pdf',
      });
      return {
        ok: true,
        message: 'PDF generated and ready to share.',
      };
    }

    return {
      ok: true,
      message: `PDF saved at ${uri}`,
    };
  } catch {
    return {
      ok: false,
      message: 'Could not generate PDF. Please try again.',
    };
  }
}
