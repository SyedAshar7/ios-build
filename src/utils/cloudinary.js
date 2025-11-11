import { CLOUDINARY_CLOUD_NAME } from "./appConfig";
import ReactNativeBlobUtil from 'react-native-blob-util';

export const uploadImageToCloudinary = async (image) => {
    const data = new FormData();

    data.append('file', {
        uri: image.uri,
        type: image.type,
        name: image.fileName,
    });
    data.append('upload_preset', 'reactNativeUpload');
    data.append('cloud_name', CLOUDINARY_CLOUD_NAME);

    try {
        const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, {
            method: 'POST',
            body: data,
        });

        const json = await res.json();

        return json.secure_url;
    } catch (err) {
        console.log('Upload failed:', err);
        return null;
    }
};

export const uploadVideoToCloudinary = async (video) => {
    const data = new FormData();

    data.append('file', {
        uri: video.uri,
        type: video.type,
        name: video.fileName,
    });
    data.append('upload_preset', 'reactNativeUpload');
    data.append('cloud_name', CLOUDINARY_CLOUD_NAME);

    try {
        const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/video/upload`, {
            method: 'POST',
            body: data,
        });

        const json = await res.json();

        return json.secure_url;
    } catch (err) {
        console.log('Upload failed:', err);
        return null;
    }
}

export const uploadToCloudinary = async (file, onProgress) => {
    const url = file.type.startsWith('image')
        ? `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`
        : `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/video/upload`;

    try {
        const formData = [
            {
                name: 'file',
                filename: file.fileName || 'upload.jpg',
                type: file.type,
                data: ReactNativeBlobUtil.wrap(decodeURI(file.uri.replace('file://', ''))),
            },
            { name: 'upload_preset', data: 'reactNativeUpload' },
            { name: 'cloud_name', data: CLOUDINARY_CLOUD_NAME },
        ];

        const res = await ReactNativeBlobUtil.fetch(
            'POST',
            url,
            {
                'Content-Type': 'multipart/form-data',
            },
            formData
        )
            .uploadProgress({ interval: 100 }, (written, total) => {
                if (onProgress) {
                    const progress = Math.round((written / total) * 100);
                    onProgress(progress);
                }
            });

        const response = JSON.parse(res.data);
        console.log('✅ Cloudinary upload success:', response);
        return response.secure_url;
    } catch (err) {
        console.log('❌ Cloudinary upload failed:', err.message || err);
        return null;
    }
};