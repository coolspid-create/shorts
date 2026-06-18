import { google } from 'googleapis';
import path from 'path';

export async function getDriveClient() {
  const credentialsPath = path.join(process.cwd(), process.env.GOOGLE_APPLICATION_CREDENTIALS || '');
  
  const auth = new google.auth.GoogleAuth({
    keyFile: credentialsPath,
    scopes: ['https://www.googleapis.com/auth/drive'],
  });

  return google.drive({ version: 'v3', auth });
}

export async function createFolderIfNotExists(drive: any, folderName: string, parentId?: string) {
  // Check if folder exists
  let query = `name = '${folderName}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
  if (parentId) {
    query += ` and '${parentId}' in parents`;
  }

  const response = await drive.files.list({
    q: query,
    fields: 'files(id, name)',
  });

  if (response.data.files && response.data.files.length > 0) {
    return response.data.files[0].id;
  }

  // Create folder
  const fileMetadata = {
    name: folderName,
    mimeType: 'application/vnd.google-apps.folder',
    parents: parentId ? [parentId] : [],
  };

  const folder = await drive.files.create({
    resource: fileMetadata,
    fields: 'id',
  });

  return folder.data.id;
}

export async function uploadFileToFolder(drive: any, folderId: string, fileName: string, content: string | Buffer | Uint8Array, mimeType: string = 'application/json') {
  const fileMetadata = {
    name: fileName,
    parents: [folderId],
  };
  
  const media = {
    mimeType: mimeType,
    body: (typeof content === 'string' && !mimeType.includes('json')) ? content : (
      Buffer.isBuffer(content) || content instanceof Uint8Array ? content : content
    ),
  };

  // Check if file exists to update or create
  const existingFiles = await drive.files.list({
    q: `name = '${fileName}' and '${folderId}' in parents and trashed = false`,
    fields: 'files(id)',
  });

  if (existingFiles.data.files && existingFiles.data.files.length > 0) {
    return drive.files.update({
      fileId: existingFiles.data.files[0].id,
      media: media,
    });
  }

  return drive.files.create({
    resource: fileMetadata,
    media: media,
    fields: 'id',
  });
}
