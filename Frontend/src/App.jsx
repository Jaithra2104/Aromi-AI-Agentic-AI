import { useState, useRef, useEffect } from "react";
import "./index.css";

function App() {

  const images = [
    "https://images.unsplash.com/photo-1517836357463-d25dfeac3438",
    "https://images.unsplash.com/photo-1554284126-aa88f22d8b74",
    "https://images.unsplash.com/photo-1506126613408-eca07ce68773",
    "https://images.unsplash.com/photo-1518611012118-696072aa579a"
  ];

  const galleryImages = [
    "https://images.unsplash.com/photo-1517836357463-d25dfeac3438",
    "https://images.unsplash.com/photo-1506126613408-eca07ce68773",
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c",
    "https://images.unsplash.com/photo-1554284126-aa88f22d8b74",
    "https://images.unsplash.com/photo-1599058917212-d750089bc07e"
  ];

  const [currentImage, setCurrentImage] = useState(0);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const chatEndRef = useRef(null);

  /* HERO SLIDER */

  useEffect(() => {
    const slider = setInterval(() => {
      setCurrentImage(prev => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(slider);
  }, []);

  /* AUTO SCROLL */

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);


  /* ==============================
      DETECT REQUESTED DAYS
  ============================== */

  const getRequestedDays = (text) => {
    const match = text.match(/(\d+)\s*day/i);
    return match ? parseInt(match[1]) : null;
  };


  /* ==============================
      DIET PLAN PARSER
  ============================== */

  const parseMealsFromText = (text, mealTypes, dayIndex) => {

    let meals = [];

    mealTypes.forEach((meal, index) => {

      const regex = new RegExp(`${meal}[^a-zA-Z]*(.*?)(?:\\n|Lunch|Snack|Dinner|$)`, "i");
      const match = text.match(regex);

      let foodName = `${meal} meal`;

      if (match && match[1]) {
        foodName = match[1].replace(/[*•-]/g, "").trim();
      }

      meals.push({
        id: `d${dayIndex}-m${index}`,
        type: meal,
        name: foodName,
        calories: 300 + index * 100,
        protein: `${15 + index * 5}g`
      });

    });

    return meals;
  };


  const extractPlanFromText = (text) => {

    const plan = {};
    const mealTypes = ["Breakfast", "Lunch", "Snack", "Dinner"];

    const dayBlocks = text.split(/day\s*(\d+)/i);

    if (dayBlocks.length > 1) {

      for (let i = 1; i < dayBlocks.length; i += 2) {

        const dayNum = dayBlocks[i];
        const dayText = dayBlocks[i + 1] || "";

        plan[dayNum] = parseMealsFromText(dayText, mealTypes, dayNum);

      }

    }

    return plan;
  };


  /* ==============================
      FALLBACK PLAN
  ============================== */

  const generateFallbackPlan = (days) => {

    const mealTypes = ["Breakfast", "Lunch", "Snack", "Dinner"];

    let plan = {};

    for (let i = 1; i <= days; i++) {

      plan[i] = mealTypes.map((meal, index) => ({
        id: `d${i}-m${index}`,
        type: meal,
        name: `${meal} healthy meal`,
        calories: 350 + index * 100,
        protein: `${15 + index * 5}g`
      }));

    }

    return plan;
  };


  /* ==============================
      BUTTON GENERATOR
  ============================== */

  const generateButtons = (text) => {

    let buttons = [];

    if (/\b(diet|meal plan|food)\b/i.test(text)) {
      buttons.push({ label: "🥗 Open Diet Plan", url: "/diet" });
    }

    if (/\b(workout|exercise|gym)\b/i.test(text)) {
      buttons.push({ label: "🏋️ Start Workout", url: "/workout" });
    }

    return buttons.length ? buttons : null;
  };


  /* ==============================
      SEND MESSAGE
  ============================== */

  const sendMessage = async () => {

    if (!input) return;

    const userMessage = { sender: "user", text: input };

    setMessages(prev => [...prev, userMessage]);

    setInput("");
    setLoading(true);

    const requestedDays = getRequestedDays(input);

    try {

      const response = await fetch("http://127.0.0.1:8000/aromi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input })
      });

      const data = await response.json();
      const aiReply = data.reply || "Sorry I couldn't respond.";

      let plan = extractPlanFromText(aiReply);

      if (Object.keys(plan).length === 0 && /\b(diet|meal)\b/i.test(input)) {

        const days = requestedDays || 3;

        plan = generateFallbackPlan(days);

      }

      if (plan && Object.keys(plan).length > 0) {
        localStorage.setItem("aromi_active_diet", JSON.stringify(plan));
      }

      setMessages(prev => [
        ...prev,
        {
          sender: "bot",
          text: aiReply,
          buttons: generateButtons(input)
        }
      ]);

    } catch {

      const fallback = generateFallbackPlan(requestedDays || 3);

      localStorage.setItem("aromi_active_diet", JSON.stringify(fallback));

      setMessages(prev => [
        ...prev,
        {
          sender: "bot",
          text: "⚠️ AROMI server unavailable. Generated temporary plan.",
          buttons: generateButtons(input)
        }
      ]);

    }

    setLoading(false);
  };


  /* ==============================
        UI
  ============================== */

  return (
    <div className="app">

      <video autoPlay muted loop className="video-bg">
        <source src="https://cdn.coverr.co/videos/coverr-man-running-on-a-treadmill-9713/1080p.mp4" type="video/mp4"/>
      </video>

      <div className="overlay"></div>

      {/* NAVBAR */}

      <div className="navbar">

        <h2>🤖 ArogyaMithra</h2>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </div>

      </div>

      {/* HERO */}

      <section id="home" className="hero">

        <div className="hero-text">

          <h1>Meet AroMi 🤖</h1>

          <p>Your AI wellness companion for fitness, diet and healthy lifestyle guidance.</p>

          <button className="try-btn" onClick={() => setOpen(true)}>
            Try AROMI
          </button>

        </div>

        <div className="hero-slider">
          <img src={images[currentImage]} className="hero-img" alt="fitness"/>
        </div>

      </section>

      {/* FEATURES */}

      <section id="features" className="features">

        <h2>Why Choose AROMI</h2>

        <div className="feature-grid">

          <div className="feature-card">
            <h3>🏋️ AI Fitness</h3>
            <p>Personalized workouts based on your goals</p>
          </div>

          <div className="feature-card">
            <h3>🥗 Smart Diet</h3>
            <p>AI generated healthy meal plans</p>
          </div>

          <div className="feature-card">
            <h3>🧘 Mental Wellness</h3>
            <p>Stress management and mindfulness</p>
          </div>

        </div>

      </section>

      {/* GALLERY */}

      <section className="gallery">

        <h2>Healthy Lifestyle</h2>

        <div className="carousel">

          <div className="carousel-track">

            {[...galleryImages, ...galleryImages].map((img, index) => (
              <img key={index} src={img} alt="fitness"/>
            ))}

          </div>

        </div>

      </section>

      {/* FLOATING CHAT BUTTON */}

      <div className="chat-icon" onClick={() => setOpen(!open)}>
        🤖
      </div>

      {/* CHAT WINDOW */}

      {open && (

        <div className="chat-popup">

          <div className="chat-header">
            🤖 AROMI Assistant
          </div>

          <div className="chat-body">

            {messages.map((msg, index) => (

              <div key={index} className={msg.sender}>

                <p style={{ whiteSpace: "pre-wrap" }}>{msg.text}</p>

                {msg.buttons && (

                  <div className="bot-links">

                    {msg.buttons.map((btn, i) => (

                      <a key={i} href={btn.url} className="chat-btn">
                        {btn.label}
                      </a>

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
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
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