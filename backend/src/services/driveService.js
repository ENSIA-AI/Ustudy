const { google } = require('googleapis');
const stream = require('stream');

/**
 * Google Drive Storage Service
 * Handles uploading files to a specific Drive folder and making them publicly viewable.
 */

// These will be loaded from .env
const CLIENT_EMAIL = process.env.GOOGLE_DRIVE_CLIENT_EMAIL;
const PRIVATE_KEY = process.env.GOOGLE_DRIVE_PRIVATE_KEY?.replace(/\\n/g, '\n');
const FOLDER_ID = process.env.GOOGLE_DRIVE_FOLDER_ID;

const SCOPES = ['https://www.googleapis.com/auth/drive.file'];

const auth = new google.auth.JWT(
    CLIENT_EMAIL,
    null,
    PRIVATE_KEY,
    SCOPES
);

const drive = google.drive({ version: 'v3', auth });

/**
 * Uploads a file to Google Drive
 * @param {Object} file - The file object from multer (buffer, originalname, mimetype)
 * @returns {Promise<string>} - The public shareable URL
 */
async function uploadFile(file) {
    if (!CLIENT_EMAIL || !PRIVATE_KEY || !FOLDER_ID) {
        throw new Error('Google Drive credentials not configured in .env');
    }

    try {
        const bufferStream = new stream.PassThrough();
        bufferStream.end(file.buffer);

        const response = await drive.files.create({
            requestBody: {
                name: `ustudy_${Date.now()}_${file.originalname}`,
                parents: [FOLDER_ID],
            },
            media: {
                mimeType: file.mimetype,
                body: bufferStream,
            },
            fields: 'id, webViewLink, webContentLink',
        });

        const fileId = response.data.id;

        // Make the file publicly readable
        await drive.permissions.create({
            fileId: fileId,
            requestBody: {
                role: 'reader',
                type: 'anyone',
            },
        });

        // Format a direct viewing link (uc?id=... is more reliable for <img> tags)
        return `https://drive.google.com/uc?id=${fileId}`;

    } catch (error) {
        console.error('Google Drive Upload Error:', error);
        throw new Error('Failed to upload image to Google Drive');
    }
}

/**
 * Optional: Delete a file from Drive
 * @param {string} fileUrl - The drive URL or ID
 */
async function deleteFile(fileUrl) {
    try {
        const fileId = fileUrl.split('id=')[1];
        if (fileId) {
            await drive.files.delete({ fileId });
        }
    } catch (error) {
        console.warn('Google Drive Delete Error (non-critical):', error);
    }
}

module.exports = {
    uploadFile,
    deleteFile
};
