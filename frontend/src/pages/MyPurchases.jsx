
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getMyPurchases } from "../services/equipmentService";
import "./MyPurchases.css";

const MyPurchases = () => {
  const navigate = useNavigate();
  const { isAuthenticated, token } = useAuth();

  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login", {
        replace: true,
        state: { from: "/equipment/my-purchases" },
      });
      return;
    }

    const fetchPurchases = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getMyPurchases(token);

        setPurchases(response.purchases || []);
      } catch (err) {
        setError(err.message || "Unable to load your purchases.");
      } finally {
        setLoading(false);
      }
    };

    fetchPurchases();
  }, [isAuthenticated, token, navigate]);

  if (!isAuthenticated) return null;

  return (
    <main className="my-purchases-page">
      <section className="my-purchases-container">
        <div className="my-purchases-header">
          <div>
            <h1>My Purchases</h1>
            <p>Keep track of the equipment you've bought.</p>
          </div>

          <button
            onClick={() => navigate("/equipment")}
            className="purchases-back-button"
          >
            Browse Equipment
          </button>
        </div>

        {loading ? (
          <p className="purchases-message">Loading your purchases...</p>
        ) : error ? (
          <p className="purchases-error">{error}</p>
        ) : purchases.length === 0 ? (
          <div className="purchases-empty">
            <h2>No Purchases Yet</h2>
            <p>
              Equipment you buy will appear here.
            </p>

            <button onClick={() => navigate("/equipment")}>
              Explore Marketplace
            </button>
          </div>
        ) : (
          <>
            <p className="purchases-count">
              {purchases.length} purchase(s)
            </p>

            <div className="my-purchases-grid">
              {purchases.map((item) => (
                <article
                  className="my-purchase-card"
                  key={item.purchase_id}
                >
                  <div className="my-purchase-image">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.equipment_name}
                      />
                    ) : (
                      <div className="my-purchase-placeholder">
                        No Image Available
                      </div>
                    )}
                  </div>

                  <div className="my-purchase-content">
                    <span className="my-purchase-category">
                      {item.category}
                    </span>

                    <h2>{item.equipment_name}</h2>

                    <p className="my-purchase-price">
                      {Number(item.purchase_price).toFixed(2)} JOD
                    </p>

                    <div className="my-purchase-info">
                      <p>
                        <strong>Condition:</strong> {item.condition}
                      </p>

                      <p>
                        <strong>Seller:</strong>{" "}
                        {item.seller_name || "TrailCamp User"}
                      </p>

                      <p>
                        <strong>Location:</strong>{" "}
                        {item.location || "Not specified"}
                      </p>

                      <p>
                        <strong>Purchased on:</strong>{" "}
                        {new Date(item.purchased_at).toLocaleDateString()}
                      </p>
                    </div>

                    <button
                      className="my-purchase-details-button"
                      onClick={() =>
                        navigate(`/equipment/${item.equipment_id}`)
                      }
                    >
                      View Details
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
};

export default MyPurchases;
