
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  getEquipmentById,
  updateEquipment,
} from "../services/equipmentService";
import "./EditEquipment.css";

const BACKEND_URL = "http://localhost:5000";
const MAX_IMAGES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const getImageUrl = (imagePath) => {
  if (!imagePath) return "";

  if (
    imagePath.startsWith("http://") ||
    imagePath.startsWith("https://")
  ) {
    return imagePath;
  }

  return `${BACKEND_URL}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
};

const EditEquipment = () => {
  const { id } = useParams();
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

  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load equipment details
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login", {
        replace: true,
        state: { from: `/equipment/${id}/edit` },
      });
      return;
    }

    const fetchEquipment = async () => {
      try {
        setLoading(true);
        setError("");

        const item = await getEquipmentById(id);

        if (!item || !item.equipment_id) {
          throw new Error("Equipment was not found.");
        }

        setFormData({
          equipment_name: item.equipment_name || "",
          description: item.description || "",
          category: item.category || "",
          condition: item.condition || "",
          price: item.price ?? "",
          location: item.location || "",
        });

        const images =
          Array.isArray(item.image_urls) && item.image_urls.length > 0
            ? item.image_urls
            : item.image_url
              ? [item.image_url]
              : [];

        setExistingImages(images);

      } catch (err) {
        setError(err.message || "Unable to load equipment.");
      } finally {
        setLoading(false);
      }
    };

    fetchEquipment();
  }, [id, isAuthenticated, navigate]);

  // Clean up preview URLs
  useEffect(() => {
    return () => {
      newImages.forEach((image) => {
        URL.revokeObjectURL(image.preview);
      });
    };
  }, [newImages]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Remove an existing image
  const removeExistingImage = (index) => {
    setExistingImages((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  // Add new images
  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    e.target.value = "";

    setError("");

    const remainingSlots =
      MAX_IMAGES - existingImages.length - newImages.length;

    if (remainingSlots <= 0) {
      setError("You can upload a maximum of 5 images.");
      return;
    }

    const validImages = [];

    for (const file of selectedFiles) {
      if (!["image/jpeg", "image/png", "image/svg+xml"].includes(file.type)) {
        setError("Only JPG, PNG, and SVG images are allowed.");
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        setError(`${file.name} exceeds the 5 MB limit.`);
        continue;
      }

      if (
        existingImages.length +
        newImages.length +
        validImages.length >= MAX_IMAGES
      ) {
        setError("You can upload a maximum of 5 images.");
        break;
      }

      validImages.push({
        file,
        preview: URL.createObjectURL(file),
      });
    }

    if (validImages.length > 0) {
      setNewImages((previous) => [...previous, ...validImages]);
    }
  };

  // Remove a newly selected image
  const removeNewImage = (index) => {
    setNewImages((previous) => {
      const imageToRemove = previous[index];

      if (imageToRemove) {
        URL.revokeObjectURL(imageToRemove.preview);
      }

      return previous.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.equipment_name.trim()) {
      setError("Please enter the equipment name.");
      return;
    }

    if (!formData.category || !formData.condition) {
      setError("Please select a category and condition.");
      return;
    }

    if (
      !Number.isFinite(Number(formData.price)) ||
      Number(formData.price) <= 0
    ) {
      setError("Please enter a valid price greater than zero.");
      return;
    }

    if (existingImages.length + newImages.length > MAX_IMAGES) {
      setError("You can keep a maximum of 5 images.");
      return;
    }

    try {
      setSaving(true);

      await updateEquipment(
        id,
        {
          ...formData,
          equipment_name: formData.equipment_name.trim(),
          price: Number(formData.price),
          keptImages: existingImages,
          images: newImages.map((image) => image.file),
        },
        token
      );

      setSuccess("Equipment updated successfully!");

      setTimeout(() => {
        navigate("/equipment/my-listings");
      }, 1000);

    } catch (err) {
      setError(err.message || "Unable to update equipment.");
    } finally {
      setSaving(false);
    }
  };

  if (!isAuthenticated) return null;

  if (loading) {
    return (
      <main className="edit-equipment-page">
        <p>Loading equipment...</p>
      </main>
    );
  }

  return (
    <main className="edit-equipment-page">
      <section className="edit-equipment-container">

        <div className="edit-equipment-heading">
          <span>TRAILCAMP MARKETPLACE</span>
          <h1>Edit Equipment</h1>
          <p>Update the information of your listed equipment.</p>
        </div>

        <form
          className="edit-equipment-form"
          onSubmit={handleSubmit}
        >
          <label htmlFor="equipment_name">Equipment Name</label>
          <input
            id="equipment_name"
            name="equipment_name"
            value={formData.equipment_name}
            onChange={handleChange}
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
            required
          />

          <label htmlFor="location">Location</label>
          <input
            id="location"
            name="location"
            value={formData.location}
            onChange={handleChange}
            maxLength={150}
          />

          <label>Equipment Images</label>

          <div className="edit-image-section">

            {existingImages.length > 0 && (
              <>
                <p className="edit-image-subtitle">
                  Current Images
                </p>

                <div className="edit-image-grid">
                  {existingImages.map((image, index) => (
                    <div className="edit-image-card" key={image}>
                      <img
                        src={getImageUrl(image)}
                        alt={`Current equipment ${index + 1}`}
                      />

                      <button
                        type="button"
                        onClick={() => removeExistingImage(index)}
                        disabled={saving}
                        aria-label="Remove existing image"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}

            <p className="edit-image-subtitle">
              Add New Images
            </p>

            <div className="equipment-image-upload">
              <input
                id="new-images"
                type="file"
                accept="image/jpeg,image/png,image/svg+xml"
                multiple
                onChange={handleImageChange}
                disabled={
                  saving ||
                  existingImages.length + newImages.length >= MAX_IMAGES
                }
              />

              <label
                htmlFor="new-images"
                className="image-upload-label"
              >
                <span>+</span>
                <strong>Upload Images</strong>
                <small>JPG, PNG, SVG – Max 5 MB each</small>
              </label>
            </div>

            {newImages.length > 0 && (
              <>
                <p className="edit-image-subtitle">
                  New Images
                </p>

                <div className="edit-image-grid">
                  {newImages.map((image, index) => (
                    <div
                      className="edit-image-card"
                      key={image.preview}
                    >
                      <img
                        src={image.preview}
                        alt={`New equipment ${index + 1}`}
                      />

                      <button
                        type="button"
                        onClick={() => removeNewImage(index)}
                        disabled={saving}
                        aria-label="Remove new image"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}

            <p className="edit-image-count">
              {existingImages.length + newImages.length} / {MAX_IMAGES} images
            </p>
          </div>

          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={5}
          />

          {error && (
            <div className="edit-equipment-error">{error}</div>
          )}

          {success && (
            <div className="edit-equipment-success">{success}</div>
          )}

          <button type="submit" disabled={saving}>
            {saving ? "Saving Changes..." : "Save Changes"}
          </button>

          <button
            type="button"
            className="edit-equipment-cancel"
            onClick={() => navigate("/equipment/my-listings")}
            disabled={saving}
          >
            Cancel
          </button>
        </form>
      </section>
    </main>
  );
};

export default EditEquipment;
