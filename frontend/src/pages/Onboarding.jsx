
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { completeOnboarding } from "../services/onboardingService";

const activitiesList = [
  { name: "Hiking", icon: "compass" },
  { name: "Camping", icon: "tent" },
  { name: "Nature Exploration", icon: "map" },
  { name: "Cultural Tourism", icon: "pin" },
];

const ActivityIcon = ({ type }) => {
  const common = {
    width: 30,
    height: 30,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  return (
    <svg {...common}>
      {type === "compass" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8 4.8-2.2Z" />
        </>
      )}

      {type === "tent" && (
        <>
          <path d="M3 20 12 4l9 16H3Z" />
          <path d="m9 20 3-8 3 8" />
          <path d="M12 4v4" />
        </>
      )}

      {type === "map" && (
        <>
          <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z" />
          <path d="M9 3v15" />
          <path d="M15 6v15" />
        </>
      )}

      {type === "pin" && (
        <>
          <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
          <circle cx="12" cy="10" r="2.5" />
        </>
      )}
    </svg>
  );
};

const Onboarding = () => {
  const navigate = useNavigate();
  const { token, updateUser } = useAuth();

const location = useLocation();


  const [step, setStep] = useState(1);
  const [activities, setActivities] = useState([]);
  const [city, setCity] = useState("");
  const [fitnessLevel, setFitnessLevel] = useState("");
  const [bio, setBio] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const toggleActivity = (activity) => {
    setActivities((previous) =>
      previous.includes(activity)
        ? previous.filter((item) => item !== activity)
        : [...previous, activity]
    );
    setError("");
  };

  const handleContinue = () => {
    if (activities.length === 0) {
      setError("Please select at least one activity.");
      return;
    }

    setError("");
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!city.trim() || !fitnessLevel) {
      setError("Please enter your city and select your fitness level.");
      return;
    }

    try {
      setLoading(true);
console.log("Selected activities:", activities);
      const data = await completeOnboarding(
        {
          activities,
          city: city.trim(),
          fitnessLevel,
          bio: bio.trim(),
        },
        token
      );
updateUser(data.user);

const returnTo = location.state?.from;

navigate(returnTo || "/home", { replace: true });

    } catch (err) {
      setError(err.message || "Unable to save your information.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="onboarding-page">
      <header className="onboarding-header">
        <div className="onboarding-brand">
          <span className="onboarding-logo">
            <svg viewBox="0 0 40 40" fill="none">
              <path
                d="M20 6 34 31H6L20 6Z"
                stroke="white"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="m20 15-7 13h14L20 15Z"
                stroke="white"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span>TrailCamp</span>
        </div>

        <span className="onboarding-step-label">
          Step {step} of 2
        </span>
      </header>

      <div className="onboarding-progress-track">
        <div
          className={`onboarding-progress-fill ${
            step === 2 ? "complete" : ""
          }`}
        />
      </div>

      <section className="onboarding-content">
        <span className="onboarding-eyebrow">
          {step === 1 ? "MAKE IT YOURS" : "ALMOST THERE"}
        </span>

        <h1>
          {step === 1
            ? "What brings you outdoors?"
            : "Tell us about yourself."}
        </h1>

        <p className="onboarding-description">
          {step === 1
            ? "Choose as many as you like. We'll use these to personalise your experience."
            : "A few details will help us personalise your TrailCamp experience."}
        </p>

        {step === 1 ? (
          <>
            <div className="onboarding-activities">
              {activitiesList.map((activity) => {
                const selected = activities.includes(activity.name);

                return (
                  <button
                    type="button"
                    key={activity.name}
                    className={`onboarding-activity ${
                      selected ? "selected" : ""
                    }`}
                    onClick={() => toggleActivity(activity.name)}
                    aria-pressed={selected}
                  >
                    <span className="onboarding-activity-icon">
                      <ActivityIcon type={activity.icon} />
                    </span>

                    <span className="onboarding-activity-name">
                      {activity.name}
                    </span>

                    <span className="onboarding-check">
                      {selected ? "✓" : ""}
                    </span>
                  </button>
                );
              })}
            </div>

            {error && (
              <div className="error-message onboarding-error">
                {error}
              </div>
            )}

            <button
              type="button"
              className="onboarding-continue"
              onClick={handleContinue}
            >
              Continue <span>→</span>
            </button>
          </>
        ) : (
          <form className="onboarding-profile-form" onSubmit={handleSubmit}>
            <label htmlFor="onboarding-city">Your city</label>
            <input
              id="onboarding-city"
              type="text"
              placeholder="e.g. Amman"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              maxLength={100}
              required
            />

            <label htmlFor="onboarding-fitness">Fitness level</label>
            <select
              id="onboarding-fitness"
              value={fitnessLevel}
              onChange={(e) => setFitnessLevel(e.target.value)}
              required
            >
              <option value="">Choose your fitness level</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            <label htmlFor="onboarding-bio">Short bio</label>
            <textarea
              id="onboarding-bio"
              placeholder="Tell us a little about your outdoor interests..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={300}
              rows={4}
            />

            <span className="onboarding-bio-counter">
              {bio.length}/300
            </span>

            {error && (
              <div className="error-message onboarding-error">
                {error}
              </div>
            )}

            <div className="onboarding-step-actions">
              <button
                type="button"
                className="onboarding-back"
                onClick={() => {
                  setStep(1);
                  setError("");
                }}
                disabled={loading}
              >
                ← Back
              </button>

              <button
                type="submit"
                className="onboarding-continue"
                disabled={loading}
              >
                {loading ? "Saving..." : "Complete →"}
              </button>
            </div>
          </form>
        )}
      </section>
    </main>
  );
};

export default Onboarding;
