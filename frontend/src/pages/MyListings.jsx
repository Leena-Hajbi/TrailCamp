
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import "./MyListings.css";
import {
  getMyEquipment,
  deleteEquipment,
} from "../services/equipmentService";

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

const MyListings = () => {
  const navigate = useNavigate();
  const { token, isAuthenticated } = useAuth();

  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this listing?"
    );

    if (!confirmed) return;

    try {
      await deleteEquipment(id, token);

      setEquipment((previous) =>
        previous.filter(
          (item) => item.equipment_id !== id
        )
      );
    } catch (err) {
      setError(err.message || "Unable to delete equipment.");
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login", {
        replace: true,
        state: { from: "/equipment/my-listings" },
      });
      return;
    }

    const fetchMyEquipment = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getMyEquipment(token);

        const items = Array.isArray(response)
          ? response
          : response.equipment ||
            response.data?.equipment ||
            response.data ||
            [];

        setEquipment(items);
      } catch (err) {
        setError(err.message || "Unable to load your listings.");
      } finally {
        setLoading(false);
      }
    };

    fetchMyEquipment();
  }, [isAuthenticated, token, navigate]);

  if (!isAuthenticated) {
    return null;
  }

  if (loading) {
    return (
      <main className="my-listings-page">
        <p className="my-listings-message">
          Loading your listings...
        </p>
      </main>
    );
  }

  return (
    <main className="my-listings-page">
      <section className="my-listings-container">
        <div className="my-listings-header">
          <button
            type="button"
            onClick={() => navigate("/equipment")}
          >
            ← Back to Marketplace
          </button>

          <div>
            <span>TRAILCAMP MARKETPLACE</span>
            <h1>My Listings</h1>
            <p>Manage the equipment you have listed for sale.</p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/equipment/add")}
          >
            + Add Equipment
          </button>
        </div>

        {error && (
          <div className="my-listings-error">
            {error}
          </div>
        )}

        {!error && equipment.length === 0 && (
          <div className="my-listings-empty">
            <h2>No listings yet</h2>
            <p>You haven't listed any equipment for sale.</p>

            <button
              type="button"
              onClick={() => navigate("/equipment/add")}
            >
              Add Your First Item
            </button>
          </div>
        )}

        {equipment.length > 0 && (
          <div className="my-listings-grid">
            {equipment.map((item) => {
              const imageList =
                Array.isArray(item.image_urls) &&
                item.image_urls.length > 0
                  ? item.image_urls
                  : item.image_url
                    ? [item.image_url]
                    : [];

              const mainImage = imageList[0];

              return (
                <article
                  className="my-listing-card"
                  key={item.equipment_id}
                >
                  <div className="my-listing-image">
                    {mainImage ? (
                      <img
                        src={getImageUrl(mainImage)}
                        alt={item.equipment_name}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="my-listing-placeholder">
                        No Image Available
                      </div>
                    )}
                  </div>

                  <div className="my-listing-content">
                    <div className="my-listing-meta">
                      <span>{item.category}</span>

                      <span
                        className={`my-listing-status ${
                          item.status === "SOLD"
                            ? "sold"
                            : "available"
                        }`}
                      >
                        {item.status || "AVAILABLE"}
                      </span>
                    </div>

                    <h2>{item.equipment_name}</h2>

                    <p className="my-listing-condition">
                      Condition: {item.condition}
                    </p>

                    <p className="my-listing-description">
                      {item.description || "No description provided."}
                    </p>

                    <div className="my-listing-footer">
                      <strong>
                        {Number(item.price).toFixed(2)} JOD
                      </strong>

                      <Link to={`/equipment/${item.equipment_id}`}>
                        View Details
                      </Link>
                    </div>

                    <div className="my-listing-actions">
                      <button
                        type="button"
                        className="my-listing-edit"
                        onClick={() =>
                          navigate(
                            `/equipment/${item.equipment_id}/edit`
                          )
                        }
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="my-listing-delete"
                        onClick={() =>
                          handleDelete(item.equipment_id)
                        }
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
};

export default MyListings;
