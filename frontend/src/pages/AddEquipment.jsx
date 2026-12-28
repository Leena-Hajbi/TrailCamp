
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { addEquipment } from "../services/equipmentService";
import "./AddEquipment.css";

const MAX_IMAGES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const AddEquipment = () => {
  const navigate = useNavigate();
  const { token, isAuthenticated } = useAuth();

  const [formData, setFormData] = useState({
    equipment_name: "",
    description: "",
    category: "",
    condition: "",
    price: "",
    location: "",
  });

  const [images, setImages] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const previews = images.map((image) => ({
    file: image,
    url: URL.createObjectURL(image),
  }));

  useEffect(() => {
    return () => {
      previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    };
  }, [images]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    setError("");

    if (images.length + selectedFiles.length > MAX_IMAGES) {
      setError(`You can upload a maximum of ${MAX_IMAGES} images.`);
      e.target.value = "";
      return;
    }

    const validImages = [];

    for (const file of selectedFiles) {
      if (!["image/jpeg", "image/png", "image/svg+xml"].includes(file.type)) {
        setError("Only JPG, PNG, and SVG images are allowed.");
        e.target.value = "";
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        setError("Each image must be 5 MB or smaller.");
        e.target.value = "";
        return;
      }

      validImages.push(file);
    }

    setImages((previous) => [...previous, ...validImages]);
    e.target.value = "";
  };

  const removeImage = (indexToRemove) => {
    setImages((previous) =>
      previous.filter((_, index) => index !== indexToRemove)
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!isAuthenticated) {
      navigate("/login", {
        state: { from: "/equipment/add" },
      });
      return;
    }

    try {
      setLoading(true);

      await addEquipment(
        {
          ...formData,
          price: Number(formData.price),
          images,
        },
        token
      );

      setSuccess("Equipment added successfully!");

      setTimeout(() => {
        navigate("/equipment");
      }, 1200);
    } catch (err) {
      setError(err.message || "Unable to add equipment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="add-equipment-page">
      <section className="add-equipment-container">
        <div className="add-equipment-heading">
          <span>TRAILCAMP MARKETPLACE</span>
          <h1>Sell Your Equipment</h1>
          <p>
            Share your outdoor gear with the TrailCamp community.
          </p>
        </div>

        <form className="add-equipment-form" onSubmit={handleSubmit}>
          <label htmlFor="equipment_name">Equipment Name</label>
          <input
            id="equipment_name"
            name="equipment_name"
            value={formData.equipment_name}
            onChange={handleChange}
            placeholder="e.g. Camping Tent"
            maxLength={150}
            required
          />

          <label htmlFor="category">Category</label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
          >
            <option value="">Select category</option>
            <option value="Tents">Tents</option>
            <option value="Backpacks">Backpacks</option>
            <option value="Sleeping Bags">Sleeping Bags</option>
            <option value="Clothing">Outdoor Clothing</option>
            <option value="Footwear">Footwear</option>
            <option value="Cooking Gear">Cooking Gear</option>
            <option value="Other">Other</option>
          </select>

          <label htmlFor="condition">Condition</label>
          <select
            id="condition"
            name="condition"
            value={formData.condition}
            onChange={handleChange}
            required
          >
            <option value="">Select condition</option>
            <option value="New">New</option>
            <option value="Like New">Like New</option>
            <option value="Good">Good</option>
            <option value="Fair">Fair</option>
          </select>

          <label htmlFor="price">Price (JOD)</label>
          <input
            id="price"
            name="price"
            type="number"
            min="0.01"
            step="0.01"
            value={formData.price}
            onChange={handleChange}
            placeholder="Enter price"
            required
          />

          <label htmlFor="location">Location</label>
          <input
            id="location"
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="e.g. Amman"
            maxLength={150}
          />

          <label>Equipment Images (Maximum 5)</label>

          <div className="equipment-image-upload">
            <input
              id="equipment-images"
              type="file"
              accept="image/jpeg,image/png,image/svg+xml"
              multiple
              onChange={handleImageChange}
              disabled={images.length >= MAX_IMAGES}
            />

            <label htmlFor="equipment-images" className="image-upload-label">
              <span>+</span>
              <strong>Add Images</strong>
              <small>JPG, PNG or SVG · Max 5 MB each</small>
            </label>
          </div>

          <div className="equipment-image-previews">
            {previews.map((preview, index) => (
              <div className="equipment-image-preview" key={preview.url}>
             <img
  src={preview.url}
  alt={`Equipment preview ${index + 1}`}
/>

                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  aria-label={`Remove image ${index + 1}`}
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          <p className="equipment-image-count">
            {images.length} / {MAX_IMAGES} images selected
          </p>

          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe your equipment..."
            rows={5}
          />

          {error && <div className="add-equipment-error">{error}</div>}
          {success && <div className="add-equipment-success">{success}</div>}

          <button type="submit" disabled={loading}>
            {loading ? "Adding Equipment..." : "Add Equipment for Sale"}
          </button>

          <button
            type="button"
            className="add-equipment-cancel"
            onClick={() => navigate("/equipment")}
            disabled={loading}
          >
            Cancel
          </button>
        </form>
      </section>
    </main>
  );
};

export default AddEquipment;
