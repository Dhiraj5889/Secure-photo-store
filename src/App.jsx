import { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [file, setFile] = useState(null);
  const [images, setImages] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null); // For modal view

  const handleUpload = () => {
    if (!file) {
      alert('Please select a file first');
      return;
    }
// test change
    const formData = new FormData();
    formData.append('file', file);

    axios
      .post('http://127.0.0.1:3001/upload', formData)
      .then(() => {
        setFile(null);
        return axios.get('http://127.0.0.1:3001/getImages');
      })
      .then((res) => setImages(res.data))
      .catch((err) => console.error('Error:', err));
  };

  useEffect(() => {
    axios
      .get('http://127.0.0.1:3001/getImages')
      .then((res) => setImages(res.data))
      .catch((err) => console.error('Error:', err));
  }, []);

  const handleImageClick = (image) => {
    setSelectedImage(image);
  };

  const closeModal = () => {
    setSelectedImage(null);
  };

  return (
    <div className="app-container">
      
      <h1>Photo Gallery</h1>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setFile(e.target.files[0])}
      />
      <button onClick={handleUpload}>Upload</button>

      <div className="image-gallery">
        {images.map((image, index) => (
          <img
            key={index}
            src={`http://127.0.0.1:3001/serveImage/${image.filename}`}
            alt={`Uploaded ${index}`}
            className="responsive-image"
            
            onClick={() => handleImageClick(image.filename)}
          />
        ))}
      </div>

      {selectedImage && (
        <div className={`modal ${selectedImage ? 'active' : ''}`} onClick={closeModal}>
          <span className="close">&times;</span>
          <div className="modal-content">
            <img
              src={`http://127.0.0.1:3001/serveImage/${selectedImage}`}
              alt="Selected"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;