import { NextResponse } from 'next/server';
import { getDriveClient, createFolderIfNotExists, uploadFileToFolder } from '@/lib/drive';
import { generateSRT } from '@/lib/srt';

export async function POST(req: Request) {
  try {
    const { script, images, audios, title } = await req.json();

    const drive = await getDriveClient();
    const folderName = `AutoShorts_${title || new Date().toISOString().split('T')[0]}`;
    
    // 1. Create Project Folder
    const folderId = await createFolderIfNotExists(drive, folderName);
    console.log(`Created/Found folder: ${folderName} (${folderId})`);

    // 2. Upload Script & SRT
    const scriptContent = JSON.stringify(script, null, 2);
    await uploadFileToFolder(drive, folderId, 'script.json', scriptContent);
    
    const srtContent = generateSRT(script.scenes || []);
    await uploadFileToFolder(drive, folderId, 'subtitles.srt', srtContent, 'text/plain');

    // 3. Upload Images
    for (const [idx, dataUrl] of images.entries()) {
      const base64Data = dataUrl.split(',')[1] || dataUrl; // Handle both data URL and pure base64
      const buffer = Buffer.from(base64Data, 'base64');
      await uploadFileToFolder(drive, folderId, `scene_${idx + 1}.png`, buffer, 'image/png');
    }

    // 4. Upload Audios (Extract base64 from data URL)
    for (const [idx, dataUrl] of audios.entries()) {
      const base64Data = dataUrl.split(',')[1];
      const buffer = Buffer.from(base64Data, 'base64');
      await uploadFileToFolder(drive, folderId, `audio_${idx + 1}.mp3`, buffer, 'audio/mpeg');
    }

    return NextResponse.json({ 
      success: true, 
      folderName,
      folderId 
    });
  } catch (error: any) {
    console.error('Export to Drive Error:', error);
    return NextResponse.json({ 
      error: error.message || 'Failed to export to Google Drive' 
    }, { status: 500 });
  }
}
