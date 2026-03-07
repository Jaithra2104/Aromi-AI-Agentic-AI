import { useState, useEffect } from "react";
import "./DietPage.css";

function DietPage() {

  /* LOAD PLAN */

  const loadPlan = () => {
    const saved = localStorage.getItem("aromi_active_diet");
    return saved ? JSON.parse(saved) : null;
  };

  const [dietPlan, setDietPlan] = useState(loadPlan);

  useEffect(() => {
    const syncPlan = () => {
      const updated = loadPlan();
      if (updated) setDietPlan(updated);
    };

    window.addEventListener("storage", syncPlan);
    return () => window.removeEventListener("storage", syncPlan);
  }, []);


  /* EMPTY STATE */

  if (!dietPlan || Object.keys(dietPlan).length === 0) {
    return (
      <div className="dashboard-container empty-state">
        <h1 className="title">No Diet Plan Yet 🥗</h1>
        <p className="subtitle">
          Ask AROMI: <br />
          <b>"Create a 7 day vegetarian diet plan"</b>
        </p>
      </div>
    );
  }

  const days = Object.keys(dietPlan);

  /* STATE */

  const [activeDay, setActiveDay] = useState(null); // null = overview mode

  const [checkedItems, setCheckedItems] = useState(() => {
    const saved = localStorage.getItem("diet_dashboard_tracker");
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem("diet_dashboard_tracker", JSON.stringify(checkedItems));
  }, [checkedItems]);


  /* ======================
     GLOBAL CALCULATIONS
  ====================== */

  const totalMeals = days.reduce((acc, d) => acc + dietPlan[d].length, 0);

  const totalCalories = days.reduce(
    (acc, d) =>
      acc +
      dietPlan[d].reduce((mAcc, m) => mAcc + (m.calories || 300), 0),
    0
  );

  const totalProtein = days.reduce(
    (acc, d) =>
      acc +
      dietPlan[d].reduce(
        (mAcc, m) => mAcc + parseInt(m.protein?.replace("g", "") || 15),
        0
      ),
    0
  );

  const avgCalories = Math.round(totalCalories / days.length);
  const avgProtein = Math.round(totalProtein / days.length);

  const completedCount = Object.values(checkedItems).filter(Boolean).length;

  const progressPercentage =
    totalMeals > 0 ? Math.round((completedCount / totalMeals) * 100) : 0;


  /* ======================
     DAY CALCULATIONS
  ====================== */

  const dayMeals = activeDay ? dietPlan[activeDay] : [];

  const dayCalories = dayMeals.reduce(
    (acc, meal) => acc + (meal.calories || 300),
    0
  );

  const dayProtein = dayMeals.reduce(
    (acc, meal) =>
      acc + parseInt(meal.protein?.replace("g", "") || 15),
    0
  );

  const dayCompleted = dayMeals.filter(
    meal => checkedItems[meal.id]
  ).length;

  const dayProgress = dayMeals.length
    ? Math.round((dayCompleted / dayMeals.length) * 100)
    : 0;


  /* FUNCTIONS */

  const toggleMeal = (id) => {
    setCheckedItems(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const resetPlan = () => {
    if (window.confirm("Reset progress?")) {
      setCheckedItems({});
      setActiveDay(null);
    }
  };


  /* UI */

  return (
    <div className="dashboard-container">

      {/* HEADER */}

      <div className="dashboard-header">

        <div>
          <h1 className="title">Your AI Diet Plan</h1>
          <p className="subtitle">
            {days.length}-Day Nutrition Plan by AROMI
          </p>
        </div>

        <div className="progress-ring-container">
          <div
            className="progress-circle"
            style={{
              background: `conic-gradient(#10b981 ${progressPercentage}%, #334155 ${progressPercentage}%)`
            }}
          >
            <div className="progress-inner">{progressPercentage}%</div>
          </div>
        </div>

      </div>


      {/* OVERVIEW / DAY CARDS */}

      {!activeDay ? (

        <div className="stats-row">

          <div className="stat-card">
            <h3>{days.length}</h3>
            <p>Total Days</p>
          </div>

          <div className="stat-card">
            <h3>{totalMeals}</h3>
            <p>Total Meals</p>
          </div>

          <div className="stat-card">
            <h3>{completedCount}</h3>
            <p>Completed Meals</p>
          </div>

          <div className="stat-card">
            <h3>{avgCalories}</h3>
            <p>Avg Calories</p>
          </div>

          <div className="stat-card">
            <h3>{avgProtein}g</h3>
            <p>Avg Protein</p>
          </div>

        </div>

      ) : (

        <div className="stats-row">

          <div className="stat-card">
            <h3>Day {activeDay}</h3>
            <p>Selected Day</p>
          </div>

          <div className="stat-card">
            <h3>{dayCalories}</h3>
            <p>Calories</p>
          </div>

          <div className="stat-card">
            <h3>{dayProtein}g</h3>
            <p>Protein</p>
          </div>

          <div className="stat-card">
            <h3>{dayCompleted}</h3>
            <p>Meals Done</p>
          </div>

          <div className="stat-card">
            <h3>{dayProgress}%</h3>
            <p>Completion</p>
          </div>

        </div>

      )}


      {/* DAY SELECTOR */}

      <div className="day-selector">

        <button
          className={`day-tab ${activeDay === null ? "active" : ""}`}
          onClick={() => setActiveDay(null)}
        >
          Overview
        </button>

        {days.map(day => (
          <button
            key={day}
            className={`day-tab ${activeDay === day ? "active" : ""}`}
            onClick={() => setActiveDay(day)}
          >
            Day {day}
          </button>
        ))}

        <button className="reset-ghost-btn" onClick={resetPlan}>
          🔄 Restart
        </button>

      </div>


      {/* MEALS */}

      {activeDay && (

        <div className="meal-list">

          {dayMeals.map((meal, index) => {

            const mealId = meal.id || `d${activeDay}-m${index}`;
            const isChecked = checkedItems[mealId] || false;

            return (

              <div
                key={mealId}
                className={`meal-card ${isChecked ? "completed" : ""}`}
                onClick={() => toggleMeal(mealId)}
              >

                <img
                  src={
                    meal.image ||
                    "https://images.unsplash.com/photo-1498837167922-ddd27525d352"
                  }
                  alt={meal.name}
                  className="meal-image"
                />

                <div className="meal-info">

                  <span className="meal-type">{meal.type}</span>

                  <h3 className="meal-name">{meal.name}</h3>

                  <div className="meal-macros">

                    <span className="macro cal">
                      🔥 {meal.calories || 300} kcal
                    </span>

                    <span className="macro pro">
                      🥩 {meal.protein || "15g"}
                    </span>

                  </div>

                </div>

                <div className="meal-action">

                  <div className={`custom-checkbox ${isChecked ? "checked" : ""}`}>
                    {isChecked && <span className="checkmark">✔</span>}
                  </div>

                </div>

              </div>

            );

          })}

        </div>

      )}


      {progressPercentage === 100 && (
        <div className="success-banner">
          🌟 You completed the entire diet plan! Amazing discipline!
        </div>
      )}

    </div>
  );
}

export default DietPage;