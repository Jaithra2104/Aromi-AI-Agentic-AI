import { useState, useEffect } from "react";
import "./DietPage.css";

function DietPage() {
  // 1. Dynamically Load the Plan from Local Storage
  const [dietPlan, setDietPlan] = useState(() => {
    const savedPlan = localStorage.getItem("aromi_active_diet");
    return savedPlan ? JSON.parse(savedPlan) : null;
  });

  // Listen for updates in case the user generates a new plan while the app is open
  useEffect(() => {
    const checkStorage = () => {
      const savedPlan = localStorage.getItem("aromi_active_diet");
      if (savedPlan) {
        setDietPlan(JSON.parse(savedPlan));
      }
    };
    window.addEventListener("storage", checkStorage);
    return () => window.removeEventListener("storage", checkStorage);
  }, []);

  // If there is no plan, show this empty state screen
  if (!dietPlan || Object.keys(dietPlan).length === 0) {
    return (
      <div className="dashboard-container" style={{ textAlign: "center", marginTop: "100px" }}>
        <h1 className="title">No Diet Plan Yet 🥗</h1>
        <p className="subtitle">Go back to the chat and ask AROMI to generate a custom diet plan based on your preferences!</p>
      </div>
    );
  }

  // 2. Dynamic Calculations based on whatever AROMI generated
  const days = Object.keys(dietPlan);
  const totalMeals = days.reduce((acc, day) => acc + dietPlan[day].length, 0);

  // 3. State Management
  const [activeDay, setActiveDay] = useState(days[0]); 
  
  const [checkedItems, setCheckedItems] = useState(() => {
    const saved = localStorage.getItem("diet_dashboard_tracker");
    return saved ? JSON.parse(saved) : {};
  });

  // Calculate Progress
  const completedCount = Object.values(checkedItems).filter(Boolean).length;
  const progressPercentage = totalMeals > 0 ? Math.round((completedCount / totalMeals) * 100) : 0;

  useEffect(() => {
    localStorage.setItem("diet_dashboard_tracker", JSON.stringify(checkedItems));
  }, [checkedItems]);

  const toggleMeal = (id) => {
    setCheckedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const resetPlan = () => {
    if (window.confirm("Restart your entire tracking progress?")) {
      setCheckedItems({});
      setActiveDay(days[0]);
    }
  };

  return (
    <div className="dashboard-container">
      
      {/* HEADER & OVERALL PROGRESS */}
      <div className="dashboard-header">
        <div>
          <h1 className="title">Your Custom Diet</h1>
          <p className="subtitle">{days.length}-Day Plan designed by AROMI.</p>
        </div>
        <div className="progress-ring-container">
          <div className="progress-circle" style={{ background: `conic-gradient(#10b981 ${progressPercentage}%, #e5e7eb ${progressPercentage}%)` }}>
            <div className="progress-inner">{progressPercentage}%</div>
          </div>
        </div>
      </div>

      {/* DAY SELECTOR TABS */}
      <div className="day-selector">
        {days.map(day => (
          <button 
            key={day} 
            className={`day-tab ${activeDay === day ? 'active' : ''}`}
            onClick={() => setActiveDay(day)}
          >
            Day {day}
          </button>
        ))}
        <button className="reset-ghost-btn" onClick={resetPlan}>🔄 Restart Progress</button>
      </div>

      {/* MEAL LIST FOR ACTIVE DAY */}
      <div className="meal-list">
        {dietPlan[activeDay].map((meal, index) => {
          // Fallback ID if the AI forgets to send one
          const mealId = meal.id || `d${activeDay}-m${index}`; 
          const isChecked = checkedItems[mealId] || false;

          return (
            <div key={mealId} className={`meal-card ${isChecked ? 'completed' : ''}`} onClick={() => toggleMeal(mealId)}>
              
              <img 
                src={meal.image || "https://images.unsplash.com/photo-1498837167922-ddd27525d352"} 
                alt={meal.name} 
                className="meal-image" 
              />
              
              <div className="meal-info">
                <span className="meal-type">{meal.type}</span>
                <h3 className="meal-name">{meal.name}</h3>
                <div className="meal-macros">
                  <span className="macro cal">🔥 {meal.calories} kcal</span>
                  <span className="macro pro">🥩 {meal.protein} pro</span>
                </div>
              </div>

              <div className="meal-action">
                <div className={`custom-checkbox ${isChecked ? 'checked' : ''}`}>
                  {isChecked && <span className="checkmark">✔</span>}
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {progressPercentage === 100 && totalMeals > 0 && (
        <div className="success-banner">
          🌟 You crushed your entire diet plan! Amazing work! 🌟
        </div>
      )}

    </div>
  );
}

export default DietPage;