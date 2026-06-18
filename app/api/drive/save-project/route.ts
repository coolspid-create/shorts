import { NextResponse } from 'next/server';
import { getDriveClient, createFolderIfNotExists, uploadFileToFolder } from '@/lib/drive';

export async function POST(req: Request) {
  try {
    const { projectTitle, workflowData, stepStatuses } = await req.json();

    const drive = await getDriveClient();

    // 1. Root folder for AutoShorts Projects (Optional, but cleaner)
    const rootFolderId = await createFolderIfNotExists(drive, 'AutoShorts_Projects');

    // 2. Specific folder for this project
    const projectFolderId = await createFolderIfNotExists(drive, projectTitle, rootFolderId);

    // 3. Save project metadata (JSON)
    const projectData = {
      projectTitle,
      workflowData,
      stepStatuses,
      updatedAt: new Date().toISOString(),
    };

    await uploadFileToFolder(
      drive, 
      projectFolderId, 
      'project_data.json', 
      JSON.stringify(projectData, null, 2)
    );

    // 4. In a real scenario, you would also upload images (Step 3/4) and audio (Step 6) here.
    // For now, saving the JSON structure is a great start.

    return NextResponse.json({ 
      success: true, 
      folderId: projectFolderId,
      message: `Project '${projectTitle}' saved to Google Drive.` 
    });
  } catch (error: any) {
    console.error('Google Drive Save Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to save to Google Drive' }, { status: 500 });
  }
}
