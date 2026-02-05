require('dotenv').config({ path: './.env' });
const driveService = require('./src/services/driveService');

async function testUpload() {
    console.log('Testing Google Drive Upload...');
    console.log('Client Email:', process.env.GOOGLE_DRIVE_CLIENT_EMAIL ? 'Set' : 'Missing');
    console.log('Private Key:', process.env.GOOGLE_DRIVE_PRIVATE_KEY ? 'Set' : 'Missing');
    console.log('Folder ID:', process.env.GOOGLE_DRIVE_FOLDER_ID ? 'Set' : 'Missing');

    try {
        // Create a mock file buffer
        const buffer = Buffer.from('Test file content ' + new Date().toISOString());
        const file = {
            buffer: buffer,
            originalname: 'test_upload.txt',
            mimetype: 'text/plain'
        };

        console.log('Uploading file...');
        const publicUrl = await driveService.uploadFile(file);
        console.log('Upload successful!');
        console.log('Public URL:', publicUrl);
    } catch (error) {
        console.error('Upload failed:', error);
    }
}

testUpload();
