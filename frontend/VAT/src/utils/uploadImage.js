import { API_PATHS } from './apiPaths';
import axiosInstance from './axiosInstance';

const uploadImage = async (imageFile) => {
    const formData = new FormData();

    //Append image file to form data
    formData.append('image', imageFile);

    try {
        const response = await axiosInstance.post(API_PATHS.AUTH.UPLOAD_IMAGE, formData, {
            headers: {
                'Content-Type': 'multipart/form-data', //to set header for file upload
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error while uploading the image', error);
        throw error; //to rethrow error for handling
    }
};

export default uploadImage;