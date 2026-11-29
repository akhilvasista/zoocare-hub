import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from '../../../context/AuthContext';
import api from '../../../api/axiosConfig';
import { Link } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

import '../../../styles/forms.css';
import '../../../styles/dashboard.css';

interface ImageType {
  _id: string;
  imageUrl: string;
}

const OrganisationAddImg: React.FC = () => {
const [images, setImages] = useState<ImageType[]>([]);
const context = useContext(AuthContext);
const organisationId = context?.user?.id;

const fetchImages = useCallback(async () => {
const res = await api.organization_api.get<ImageType[]>(`/images?organisation_id=${organisationId}`);
setImages(res.data);
}, [organisationId]);

  useEffect(() => {
    fetchImages();
  }, [fetchImages]);

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const formData = new FormData();
      Array.from(files).forEach((file) => {
        formData.append("images", file);
      });
      formData.append("organisation_id", organisationId);

      const res = await api.organization_api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setImages((prev) => [...prev, ...(res as any).data.images]);
    }
  };

  const deleteImage = async (id: string) => {
    await api.organization_api.delete(`/image/${id}`);
    setImages((prev) => prev.filter((img) => img._id !== id));
  };

  return (
    <div className="center-page">
      <div className="dashboard-container">
        <div className="dashboard-header">
        <Link className="back-button" to="/organisation"><ArrowBackIcon /></Link>
        
          <h2>Images Gallary</h2>
        </div>
        <div className="dashboard-content">
        <h2>Add Organisation Images Here</h2>
        <div className="gallery-container">
      <div className="image-item add-image">
        <label className="upload-label">
          <img 
          src="https://static.thenounproject.com/png/4059754-200.png" 
          alt="Upload"
          style={{ width: '100px', height: '50px%', objectFit: 'contain' }}
        />
          <input
            type="file"
            multiple
            accept=".jpg, .jpeg, .png"
            className="hidden-input"
            onChange={handleImageUpload}
          />
        </label>
      </div>

      {images.map((img) => (
        <div className="image-item" key={img._id}>
          {/* <img src={img.imageUrl} alt="uploaded" className="image" /> */}
          <img 
          src={`${process.env.REACT_APP_MEDIA_URL}${img.imageUrl}`}
          alt="Organisation gallery"
          style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          borderRadius: "6px",
        }}
          />
          <button className="img-delete-btn" onClick={() => deleteImage(img._id)}>×</button>
        </div>
        
      ))}
    </div>
        </div>
      </div>
    </div>
  );
};

export default OrganisationAddImg;
