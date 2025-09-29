import  { useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import Resizer from "react-image-file-resizer";

interface FormData {
  image: FileList;
}

export default function UploadImage1() {
  const { register, handleSubmit, reset } = useForm<FormData>();
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);

  const resizeFile = (file: File): Promise<Blob> =>
    new Promise((resolve) => {
      Resizer.imageFileResizer(
        file,
        800, 
        800, 
        "JPEG", 
        80,
        0, 
        (uri) => {
          resolve(uri as Blob);
        },
        "blob" 
      );
    });

  const onSubmit = async (data: FormData) => {
    if (!data.image || data.image.length === 0) {
      alert("Bạn phải chọn ảnh");
      return;
    }

    try {
      const compressedBlob = await resizeFile(data.image[0]);

      const formData = new FormData();
      formData.append("file", compressedBlob, "compressed.jpg");
      formData.append("upload_preset",import.meta.env.VITE_PROJECT_NAME );
      formData.append("cloud_name", import.meta.env.VITE_CLOUNDINARY_NAME);

      const res = await axios.post(
        "https://api.cloudinary.com/v1_1/dwpueerdh/image/upload",
        formData
      );

      setUploadedUrl(res.data.secure_url);
      reset();
    } catch (err) {
      console.error(err);
      alert("Upload thất bại");
    }
  };

  return (
    <div style={{ maxWidth: 500, margin: "0 auto" }}>
      <h2>Upload ảnh (đã nén) lên Cloudinary</h2>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div style={{ marginBottom: 10 }}>
          <label>Chọn ảnh:</label>
          <input {...register("image")} type="file" accept="image/*" />
        </div>
        <button type="submit">Upload</button>
      </form>

      {uploadedUrl && (
        <div style={{ marginTop: 20 }}>
          <p>Ảnh đã nén & upload:</p>
          <img
            src={uploadedUrl}
            alt="uploaded"
            style={{ maxWidth: "100%", border: "1px solid #ccc" }}
          />
        </div>
      )}
    </div>
  );
}
