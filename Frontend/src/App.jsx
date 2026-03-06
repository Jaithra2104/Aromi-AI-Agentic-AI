import { useState, useRef, useEffect } from "react";
import "./index.css";

function App() {

  const images = [
    "https://images.unsplash.com/photo-1517836357463-d25dfeac3438",
    "https://images.unsplash.com/photo-1554284126-aa88f22d8b74",
    "https://images.unsplash.com/photo-1506126613408-eca07ce68773",
    "https://images.unsplash.com/photo-1518611012118-696072aa579a"
  ];

  const [currentImage, setCurrentImage] = useState(0);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const chatEndRef = useRef(null);

  /* HERO IMAGE AUTO SWIPE */
  useEffect(() => {
    const slider = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(slider);
  }, []);

  /* CHAT AUTO SCROLL */
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  /* -----------------------------------------------------------
     BULLETPROOF TEXT PARSER
  -------------------------------------------------------------*/
  const parseMealsFromText = (text, mealTypes, defaultImages, dayIndex) => {
    let mealsForDay = [];
    mealTypes.forEach((meal, index) => {
        // Look for "Breakfast:", "Breakfast -", etc., and grab the text after it
        const mealRegex = new RegExp(`${meal}[^a-zA-Z]*(.*?)(?:\n|kcal|calories|protein|Lunch|Snack|Dinner|$)`, "i");
        const match = text.match(mealRegex);

        let foodName = `${meal} (Not Specified)`;
        let calories = 300 + (index * 50);
        let protein = "15g";

        if (match && match[1]) {
            foodName = match[1].replace(/[*•\-]/g, '').trim();
            if (foodName.length > 35) foodName = foodName.substring(0, 35) + "...";
            if (foodName.length === 0) foodName = `${meal} Meal`;

            const chunk = text.substring(match.index, match.index + 150);
            const calMatch = chunk.match(/(\d+)\s*(kcal|cal|calories)/i);
            if (calMatch) calories = parseInt(calMatch[1]);
            const proMatch = chunk.match(/(\d+)\s*(g|grams)?\s*protein/i);
            if (proMatch) protein = proMatch[1] + "g";
        }

        mealsForDay.push({
            id: `d${dayIndex}-m${index + 1}`,
            type: meal,
            name: foodName,
            calories: calories,
            protein: protein,
            image: defaultImages[meal]
        });
    });
    return mealsForDay;
  };

  const extractPlanFromText = (text) => {
    const plan = {};
    const mealTypes = ["Breakfast", "Lunch", "Snack", "Dinner"];
    const isVeg = text.toLowerCase().includes("veg");

    const defaultImages = {
      Breakfast: isVeg ? "https://images.unsplash.com/photo-1525351484163-7529414344d8" : "https://images.unsplash.com/photo-1517673132405-a56a62b18caf",
      Lunch: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd",
      Snack: "https://images.unsplash.com/photo-1604908177522-3c7f9c9e984c",
      Dinner: isVeg ? "https://images.unsplash.com/photo-1546069901-ba9599a7e63c" : "https://images.unsplash.com/photo-1555939594-58d7cb561ad1"
    };

    // Split text by "Day 1", "Day 2", etc.
    const dayBlocks = text.split(/(?:\*\*|#)?\s*Day\s*[:\-]?\s*(\d+)\s*(?:\*\*|#)?/i);

    if (dayBlocks.length > 1) {
        for (let i = 1; i < dayBlocks.length; i += 2) {
            const dayNum = dayBlocks[i];
            const dayText = dayBlocks[i+1] || "";
            plan[dayNum] = parseMealsFromText(dayText, mealTypes, defaultImages, dayNum);
        }
    } else {
        // If the AI forgot to say "Day 1", assume it's all just one day.
        plan["1"] = parseMealsFromText(text, mealTypes, defaultImages, "1");
    }

    // Check if the parser actually found any real meals
    const foundRealMeals = Object.values(plan).some(dayMeals => 
      dayMeals.some(meal => !meal.name.includes("(Not Specified)"))
    );

    return foundRealMeals ? plan : null;
  };

  /* -----------------------------------------------------------
     SAFETY NET: FALLBACK GENERATOR
  -------------------------------------------------------------*/
  const generateFallbackPlan = (userText) => {
    const isVeg = userText.toLowerCase().includes("veg") || userText.toLowerCase().includes("vegetarian");
    const daysMatch = userText.match(/(\d+)\s*day/i);
    const numDays = daysMatch ? parseInt(daysMatch[1]) : 3;
    let plan = {};
    
    for (let i = 1; i <= numDays; i++) {
      plan[i] = [
        { id: `d${i}-m1`, type: "Breakfast", name: isVeg ? "Avocado Toast" : "Eggs & Bacon", calories: 350, protein: "15g", image: isVeg ? "https://images.unsplash.com/photo-1525351484163-7529414344d8" : "https://images.unsplash.com/photo-1517673132405-a56a62b18caf" },
        { id: `d${i}-m2`, type: "Lunch", name: isVeg ? "Quinoa Salad" : "Chicken & Rice", calories: 400, protein: "20g", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd" },
        { id: `d${i}-m3`, type: "Snack", name: "Mixed Nuts", calories: 200, protein: "8g", image: "https://images.unsplash.com/photo-1604908177522-3c7f9c9e984c" },
        { id: `d${i}-m4`, type: "Dinner", name: isVeg ? "Tofu Stir-fry" : "Grilled Salmon", calories: 450, protein: "30g", image: isVeg ? "https://images.unsplash.com/photo-1546069901-ba9599a7e63c" : "https://images.unsplash.com/photo-1555939594-58d7cb561ad1" }
      ];
    }
    return plan;
  };

  /* AI BUTTON GENERATOR */
  const generateButtons = (userText) => {
    if (!userText) return null;
    let buttons = [];
    if (/\b(breakfast|lunch|dinner|meal plan|calories|protein|diet|food)\b/i.test(userText)) {
      buttons.push({ label: "🥗 Open Diet Plan", url: "/diet" });
    }
    if (/\b(workout|exercise|training|fitness|gym)\b/i.test(userText)) {
      buttons.push({ label: "🏋️ Start Workout", url: "/workout" });
    }
    return buttons.length > 0 ? buttons : null;
  };

  /* SEND MESSAGE */
  const sendMessage = async () => {
    if (!input) return;

    const userMessage = { sender: "user", text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/aromi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage.text })
      });

      const data = await response.json();
      const aiTextReply = data.reply || "Sorry, I couldn't generate a response.";
      
      // 1. Try to parse the text
      let generatedPlan = extractPlanFromText(aiTextReply);

      // 2. THE SAFETY NET: If parsing failed, use the fallback!
      if (!generatedPlan && /\b(diet|meal plan|food)\b/i.test(userMessage.text)) {
        console.warn("Parser failed to read AI text. Triggering fallback UI.");
        generatedPlan = generateFallbackPlan(userMessage.text);
      }

      // 3. Save to storage
      if (generatedPlan) {
        localStorage.setItem("aromi_active_diet", JSON.stringify(generatedPlan));
        localStorage.removeItem("diet_dashboard_tracker"); 
      }

      setMessages(prev => [
        ...prev, 
        {
          sender: "bot",
          text: aiTextReply,
          buttons: generateButtons(userMessage.text)
        }
      ]);

    } catch {
      // If n8n completely crashes, STILL trigger the fallback!
      const fallback = generateFallbackPlan(userMessage.text);
      localStorage.setItem("aromi_active_diet", JSON.stringify(fallback));
      localStorage.removeItem("diet_dashboard_tracker");

      setMessages(prev => [
        ...prev,
        { 
          sender: "bot", 
          text: "⚠️ AROMI is currently offline, but I generated an emergency plan for you!",
          buttons: generateButtons(userMessage.text)
        }
      ]);
    }

    setLoading(false);
  };

  return (
    <div>
      {/* NAVBAR */}
      <div className="navbar">
        <h2>🤖 ArogyaMithra</h2>
        <div className="nav-links">
          <a href="#">Home</a>
          <a href="#">Features</a>
          <a href="#">About</a>
          <a href="#">Contact</a>
        </div>
      </div>

      {/* HERO SECTION */}
      <div className="hero">
        <div className="hero-text">
          <h1>Meet AROMI 🤖</h1>
          <p>AROMI is your AI powered wellness assistant helping you stay healthy with personalized fitness, diet and lifestyle advice.</p>
          <button className="try-btn" onClick={() => setOpen(true)}>Try AROMI</button>
        </div>
        <div className="hero-slider">
          <img src={images[currentImage]} className="hero-img" alt="Hero slider" />
        </div>
      </div>

      {/* FEATURES */}
      <div className="features">
        <h2>Why Choose AROMI</h2>
        <div className="feature-grid">
          <div className="feature-card">🏋️ AI Fitness Guidance<p>Personalized workout plans for your lifestyle.</p></div>
          <div className="feature-card">🥗 Smart Diet Advice<p>Healthy meal recommendations powered by AI.</p></div>
          <div className="feature-card">🧘 Stress Management<p>Mindfulness and relaxation techniques.</p></div>
        </div>
      </div>

      {/* STATS */}
      <div className="stats">
        <h2>AROMI Impact</h2>
        <div className="stats-grid">
          <div><h1>24/7</h1><p>AI Wellness Support</p></div>
          <div><h1>10K+</h1><p>Health Tips Generated</p></div>
          <div><h1>100%</h1><p>Personalized Guidance</p></div>
        </div>
      </div>

      {/* FLOATING AI BUTTON */}
      <div className="chat-icon" onClick={() => setOpen(!open)}>🤖</div>

      {/* CHAT WINDOW */}
      {open && (
        <div className="chat-popup">
          <div className="chat-header">🤖 AROMI Assistant</div>
          <div className="chat-body">
            {messages.map((msg, index) => (
              <div key={index} className={msg.sender}>
                <p style={{ whiteSpace: "pre-wrap" }}>{msg.text}</p>
                {msg.buttons && (
                  <div className="bot-links">
                    {msg.buttons.map((btn, i) => (
                      <a key={i} href={btn.url} className="chat-btn">{btn.label}</a>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && <div className="bot typing">AROMI is thinking...</div>}
            <div ref={chatEndRef}></div>
          </div>
          <div className="chat-input">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Ask AROMI..."
            />
            <button onClick={sendMessage}>Send</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;