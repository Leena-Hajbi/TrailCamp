
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAllEquipment } from "../services/equipmentService";
import "./EquipmentMarketplace.css";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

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

function EquipmentMarketplace() {
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [maxPrice, setMaxPrice] = useState("");

  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const handleAddEquipment = () => {
    if (isAuthenticated) {
      navigate("/equipment/add");
    } else {
      navigate("/login", {
        state: { from: "/equipment/add" },
      });
    }
  };

  useEffect(() => {
    const loadEquipment = async () => {
      try {
        const data = await getAllEquipment();
        setEquipment(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadEquipment();
  }, []);

  const categories = [
    "All",
    ...new Set(equipment.map((item) => item.category)),
  ];

  const filteredEquipment = equipment.filter((item) => {
    const matchesSearch =
      item.equipment_name.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || item.category === category;

    const matchesPrice =
      maxPrice === "" || Number(item.price) <= Number(maxPrice);

    return matchesSearch && matchesCategory && matchesPrice;
  });

  return (
    <div className="equipment-page">
      <Navbar>
        <section className="equipment-hero">
          <div className="equipment-hero-content">
            <span className="equipment-eyebrow">
              TRAILCAMP COMMUNITY
            </span>

            <h1>Equipment Marketplace</h1>

            <p>
              Find the right outdoor gear for your next adventure.
              Buy and sell equipment with the TrailCamp community.
            </p>
          </div>
        </section>
      </Navbar>

      <main className="equipment-container">
        <div className="equipment-heading">
          <div>
            <h2>Explore Equipment</h2>
            <p>Discover gear listed by other adventurers.</p>
          </div>

          <div className="equipment-heading-actions">
            {isAuthenticated && (
              <>
                <button
                  type="button"
                  className="equipment-my-listings-button"
                  onClick={() => navigate("/equipment/my-listings")}
                >
                  My Listings
                </button>

                <button
                  type="button"
                  className="equipment-my-listings-button"
                  onClick={() => navigate("/equipment/my-purchases")}
                >
                  My Purchases
                </button>
              </>
            )}

            <button
              type="button"
              className="equipment-add-button"
              onClick={handleAddEquipment}
            >
              + Add Equipment
            </button>
          </div>
        </div>

        <div className="equipment-filters">
          <input
            type="text"
            placeholder="Search equipment..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="0"
            placeholder="Maximum price (JOD)"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
        </div>

        {loading && (
          <p className="equipment-message">
            Loading equipment...
          </p>
        )}

        {!loading && error && (
          <p className="equipment-error">{error}</p>
        )}

        {!loading && !error && filteredEquipment.length === 0 && (
          <div className="equipment-empty">
            <h3>No equipment found</h3>
            <p>Try changing your search or filters.</p>
          </div>
        )}

        {!loading && !error && filteredEquipment.length > 0 && (
          <div className="equipment-grid">
            {filteredEquipment.map((item) => {
              const imageList =
                Array.isArray(item.image_urls) && item.image_urls.length > 0
                  ? item.image_urls
                  : item.image_url
                    ? [item.image_url]
                    : [];

              const mainImage = imageList[0];

              return (
                <article
                  className="equipment-card"
                  key={item.equipment_id}
                >
                  <div className="equipment-image">
                    {mainImage ? (
                      <img
                        src={getImageUrl(mainImage)}
                        alt={item.equipment_name}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="equipment-image-placeholder">
                        Outdoor Gear
                      </div>
                    )}

                    <span className="equipment-category">
                      {item.category}
                    </span>
                  </div>

                  <div className="equipment-card-content">
                    <span className="equipment-condition">
                      {item.condition}
                    </span>

                    <h3>{item.equipment_name}</h3>

                    <p className="equipment-description">
                      {item.description || "No description available."}
                    </p>

                    <div className="equipment-card-footer">
                      <div>
                        <strong>
                          {Number(item.price).toFixed(2)} JOD
                        </strong>

                        <span>Seller: {item.seller_name}</span>
                      </div>

                      <Link
                        to={`/equipment/${item.equipment_id}`}
                        className="equipment-view-button"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default EquipmentMarketplace;
