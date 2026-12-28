
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  getEquipmentById,
  buyEquipment,
} from "../services/equipmentService";
import "./EquipmentDetails.css";

const BACKEND_URL = "http://localhost:5000";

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

const EquipmentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user, token } = useAuth();

  const [equipment, setEquipment] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchEquipment = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getEquipmentById(id);

        const item =
          response.equipment ||
          response.data?.equipment ||
          response.data ||
          response;

        if (!item || !item.equipment_id) {
          throw new Error("Equipment not found.");
        }

        setEquipment(item);
        setSelectedImage(0);
      } catch (err) {
        setError(err.message || "Unable to load equipment details.");
      } finally {
        setLoading(false);
      }
    };

    fetchEquipment();
  }, [id]);

  const images =
    Array.isArray(equipment?.image_urls) && equipment.image_urls.length > 0
      ? equipment.image_urls
      : equipment?.image_url
        ? [equipment.image_url]
        : [];

  const isOwner =
    user &&
    Number(user.user_id ?? user.userId) === Number(equipment?.user_id);

  const handleBuy = () => {
    setError("");
    setSuccess("");

    if (!isAuthenticated) {
      navigate("/login", {
        state: { from: `/equipment/${id}` },
      });
      return;
    }

    if (isOwner) {
      setError("You cannot buy your own equipment.");
      return;
    }

    if (equipment.status !== "AVAILABLE") {
      setError("This equipment is no longer available.");
      return;
    }

    setShowConfirmation(true);
  };

  const handleConfirmPurchase = async () => {
    try {
      setBuying(true);
      setError("");
      setSuccess("");

      const response = await buyEquipment(id, token);

      setEquipment((previous) => ({
        ...previous,
        status: "SOLD",
      }));

      setShowConfirmation(false);
      setSuccess(
        response.message || "Equipment purchased successfully!"
      );
    } catch (err) {
      setError(err.message || "Unable to complete the purchase.");
    } finally {
      setBuying(false);
    }
  };

  if (loading) {
    return (
      <main className="equipment-details-page">
        <p>Loading equipment details...</p>
      </main>
    );
  }

  if (error && !equipment) {
    return (
      <main className="equipment-details-page">
        <p className="equipment-details-error">{error}</p>
        <button onClick={() => navigate("/equipment")}>
          Back to Marketplace
        </button>
      </main>
    );
  }

  if (!equipment) return null;

  return (
    <main className="equipment-details-page">
      <section className="equipment-details-container">
        <button
          className="equipment-back-button"
          onClick={() => navigate("/equipment")}
        >
          ← Back to Marketplace
        </button>

        <div className="equipment-details-card">
          <div className="equipment-details-image">
            {images.length > 0 ? (
              <img
                src={getImageUrl(images[selectedImage])}
                alt={equipment.equipment_name}
              />
            ) : (
              <div className="equipment-details-placeholder">
                No Image Available
              </div>
            )}

            {images.length > 1 && (
              <div className="equipment-image-thumbnails">
                {images.map((image, index) => (
                  <button
                    type="button"
                    key={`${image}-${index}`}
                    className={
                      selectedImage === index
                        ? "equipment-thumbnail active"
                        : "equipment-thumbnail"
                    }
                    onClick={() => setSelectedImage(index)}
                    aria-label={`View image ${index + 1}`}
                  >
                    <img
                      src={getImageUrl(image)}
                      alt={`${equipment.equipment_name} ${index + 1}`}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="equipment-details-content">
            <div className="equipment-details-meta">
              <span>{equipment.category}</span>

              <span
                className={`equipment-details-status ${
                  equipment.status === "SOLD" ? "sold" : "available"
                }`}
              >
                {equipment.status}
              </span>
            </div>

            <h1>{equipment.equipment_name}</h1>

            <strong className="equipment-details-price">
              {Number(equipment.price).toFixed(2)} JOD
            </strong>

            <div className="equipment-details-info">
              <p>
                <strong>Condition:</strong> {equipment.condition}
              </p>

              <p>
                <strong>Location:</strong>{" "}
                {equipment.location || "Not specified"}
              </p>

              <p>
                <strong>Seller:</strong>{" "}
                {equipment.seller_name || "TrailCamp User"}
              </p>
            </div>

            <div className="equipment-details-description">
              <h2>Description</h2>
              <p>
                {equipment.description || "No description provided."}
              </p>
            </div>

            {error && (
              <div className="equipment-details-error">
                {error}
              </div>
            )}

            {success && (
              <div className="equipment-purchase-success">
                {success}
              </div>
            )}

            {showConfirmation && equipment.status === "AVAILABLE" && (
              <div className="equipment-purchase-confirmation">
                <h3>Confirm Your Purchase</h3>
                <p>
                  Are you sure you want to buy{" "}
                  <strong>{equipment.equipment_name}</strong> for{" "}
                  <strong>
                    {Number(equipment.price).toFixed(2)} JOD
                  </strong>
                  ?
                </p>

                <div className="equipment-confirmation-actions">
                  <button
                    type="button"
                    onClick={() => setShowConfirmation(false)}
                    disabled={buying}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleConfirmPurchase}
                    disabled={buying}
                  >
                    {buying ? "Processing..." : "Confirm Purchase"}
                  </button>
                </div>
              </div>
            )}

            {equipment.status === "SOLD" ? (
              <button className="equipment-buy-button" disabled>
                Sold
              </button>
            ) : isOwner ? (
              <button
                className="equipment-buy-button"
                onClick={() =>
                  navigate(`/equipment/${equipment.equipment_id}/edit`)
                }
              >
                Edit Your Listing
              </button>
            ) : (
              !showConfirmation && (
                <button
                  className="equipment-buy-button"
                  onClick={handleBuy}
                >
                  Buy Now
                </button>
              )
            )}
          </div>
        </div>
      </section>
    </main>
  );
};

export default EquipmentDetails;
