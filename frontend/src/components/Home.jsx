
// function Home({ onLogin, onSignUp }) {
//   return (
//     <div className="home-page">

//       {/* NAVBAR */}
//       <nav className="home-navbar">
//         <a href="/" className="home-logo">
//           Sigma Prime AI<span>.</span>
//         </a>

//         <div className="home-nav-links">
//           <a href="#home">Home</a>
//           <a href="#features">Features</a>
//           <a href="#about">About</a>
//         </div>

//         <div className="home-nav-actions">
//           <button
//             className="home-login-btn"
//             onClick={onLogin}
//           >
//             Login
//           </button>

//           <button
//             className="home-signup-btn"
//             onClick={onSignUp}
//           >
//             Sign Up
//           </button>
//         </div>
//       </nav>

//       {/* HERO */}
//       <section className="home-hero" id="home">

//         <div className="home-badge">
//           <span className="home-status-dot"></span>
//           YOUR PERSONAL AI ASSISTANT
//         </div>

//         <h1>
//           Your Intelligence.
//           <br />
//           <span>Amplified by AI.</span>
//         </h1>

//         <p className="home-description">
//           Think smarter, learn faster and get more done.
//           Chat with AI, understand your documents and
//           explore a new way to work with information.
//         </p>

//         <div className="home-hero-actions">
//           <button
//             className="home-get-started"
//             onClick={onSignUp}
//           >
//             Get Started
//             <span> →</span>
//           </button>

//           <button
//             className="home-explore-btn"
//             onClick={() =>
//               document.getElementById("features")?.scrollIntoView({
//                 behavior: "smooth"
//               })
//             }
//           >
//             Explore Features
//           </button>
//         </div>

//         <div className="home-hero-note">
//           Your ideas. Your documents. One intelligent assistant.
//         </div>

//       </section>

//       {/* FEATURES */}
//       <section className="home-features" id="features">

//         <div className="home-section-heading">
//           <span>WHAT SIGMA PRIME AI CAN DO</span>

//           <h2>Everything you need to think bigger.</h2>

//           <p>
//             Powerful AI capabilities designed to make your
//             everyday work easier.
//           </p>
//         </div>

//         <div className="home-feature-grid">

//           <div className="home-feature-card">
//             <div className="home-feature-icon">✦</div>
//             <h3>AI Conversations</h3>
//             <p>
//               Ask questions, explore ideas and get helpful
//               answers through intelligent conversations.
//             </p>
//           </div>

//           <div className="home-feature-card">
//             <div className="home-feature-icon">▤</div>
//             <h3>PDF Intelligence</h3>
//             <p>
//               Upload documents, understand their contents
//               and find information through AI.
//             </p>
//           </div>

//           <div className="home-feature-card">
//             <div className="home-feature-icon">◈</div>
//             <h3>Smart Memory</h3>
//             <p>
//               Keep your conversations and return to your
//               previous chats whenever you need them.
//             </p>
//           </div>

//           <div className="home-feature-card">
//             <div className="home-feature-icon">⚡</div>
//             <h3>Multiple AI Models</h3>
//             <p>
//               Choose from available Gemini models to
//               personalize your AI experience.
//             </p>
//           </div>

//         </div>
//       </section>

//       {/* ABOUT */}
//       <section className="home-about" id="about">

//         <span>MEET SIGMA PRIME AI</span>

//         <h2>
//           A smarter way to work
//           <br />
//           with information.
//         </h2>

//         <p>
//           Sigma Prime AI brings AI conversations, document
//           understanding and chat history together in
//           one simple workspace.
//         </p>

//         <button
//           className="home-get-started"
//           onClick={onSignUp}
//         >
//           Start Your Journey →
//         </button>

//       </section>

//       {/* FOOTER */}
//       <footer className="home-footer">

//         <a href="/" className="home-logo">
//           Sigma Prime AI<span>.</span>
//         </a>

//         <p>
//           Your intelligence, amplified by AI.
//         </p>

//         <span className="home-copyright">
//           © {new Date().getFullYear()} Sigma Prime AI.
//           All rights reserved.
//         </span>

//       </footer>

//     </div>
//   );
// }

// export default Home;

function Home({ onLogin, onSignUp }) {
  return (
    <div className="home-page">

      {/* NAVBAR */}
      <nav className="home-navbar">

        <a href="/" className="home-logo">
          Sigma Prime AI<span>.</span>
        </a>

        <div className="home-nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </div>

        <div className="home-nav-actions">

          <button
            className="home-login-btn"
            onClick={onLogin}
          >
            Login
          </button>

          <button
            className="home-signup-btn"
            onClick={onSignUp}
          >
            Sign Up
          </button>

        </div>

      </nav>

      {/* HERO */}
      <section className="home-hero" id="home">

        <div className="home-badge">
          <span className="home-status-dot"></span>
          YOUR PERSONAL AI ASSISTANT
        </div>

        <h1>
          Your Intelligence.
          <br />
          <span>Amplified by AI + Web Development.</span>
        </h1>

        <p className="home-description">
          Think smarter, learn faster and get more done.
          Chat with AI, understand your documents and
          explore a new way to work with information.
        </p>

        <div className="home-hero-actions">

          <button
            className="home-get-started"
            onClick={onSignUp}
          >
            Get Started
            <span> →</span>
          </button>

          <button
            className="home-explore-btn"
            onClick={() =>
              document.getElementById("features")?.scrollIntoView({
                behavior: "smooth"
              })
            }
          >
            Explore Features
          </button>

        </div>

        <div className="home-hero-note">
          Your ideas. Your documents. One intelligent assistant.
        </div>

      </section>

      {/* FEATURES */}
      <section className="home-features" id="features">

        <div className="home-section-heading">

          <span>WHAT SIGMA PRIME AI CAN DO</span>

          <h2>Everything you need to think bigger.</h2>

          <p>
            Powerful AI capabilities designed to make your
            everyday work easier.
          </p>

        </div>

        <div className="home-feature-grid">

          <div className="home-feature-card">
            <div className="home-feature-icon">✦</div>

            <h3>AI Conversations</h3>

            <p>
              Ask questions, explore ideas and get helpful
              answers through intelligent conversations.
            </p>
          </div>

        

<div className="home-feature-card">
  <div className="home-feature-icon">⌘</div>

  <h3>Modern Web Development</h3>

  <p>
    Built with modern web technologies to deliver
    a responsive, interactive user
    experience.
  </p>
</div>
  

          <div className="home-feature-card">
            <div className="home-feature-icon">▤</div>

            <h3>PDF Intelligence</h3>

            <p>
              Upload documents, understand their contents
              and find information through AI.
            </p>
          </div>

          <div className="home-feature-card">
            <div className="home-feature-icon">◈</div>

            <h3>Smart Memory</h3>

            <p>
              Keep your conversations and return to your
              previous chats whenever you need them.
            </p>
          </div>

         

        </div>

      </section>

      {/* ABOUT */}
      <section className="home-about" id="about">

        <span>MEET SIGMA PRIME AI</span>

        <h2>
          More than just an AI chatbot.
          <br />
          <span>Built for intelligent experiences.</span>
        </h2>

        <p className="home-about-description">
          Sigma Prime AI is an AI-powered platform designed
          to make learning, productivity and information
          management smarter and easier.

          Combining advanced AI capabilities with modern
          web technologies, it brings intelligent conversations,
          document understanding and personalized AI tools
          together in one workspace.
        </p>

        {/* TECHNOLOGY STACK */}
        <div className="home-about-tech">

          <h3>Technologies We Use</h3>

          <p>
            Built using modern technologies to deliver
            a powerful, reliable and intelligent experience.
          </p>

          <div className="home-tech-list">

            <span>React.js</span>
            <span>Node.js</span>
            <span>Express.js</span>
            <span>MongoDB</span>
          
          
            <span>REST API</span>
             
            <span>RAG Architecture</span>

            <span>Vector Search</span>
              
            <span>Gemini AI</span>
              <span>Cloudflare AI</span>
              <span>NLP</span>
              <span>CV</span>
             

           

          </div>

        </div>

        {/* ADVANCED FEATURES */}
        <div className="home-about-features">

          <h3>Powerful Features</h3>

          <p className="home-about-features-description">
            Explore the technologies and capabilities
            that power Sigma Prime AI.
          </p>

          <div className="home-about-grid">

            {/* AI CONVERSATIONS */}
            <div className="home-about-card">
              <span>✦</span>

              <h4>AI Conversations</h4>

              <p>
                Intelligent conversations powered by
                Google's Gemini AI.
              </p>
            </div>

            {/* FULL-STACK DEVELOPMENT */}
<div className="home-about-card">
  <span>✨</span>

  <h4>Full-Stack Architecture</h4>

  <p>
    Seamlessly connecting frontend, backend and
    database technologies to build scalable and
    reliable web applications.
  </p>
</div>


            {/* RAG */}
            <div className="home-about-card">
              <span>🔍</span>

              <h4>RAG Technology</h4>

              <p>
                Retrieval-Augmented Generation for
                context-aware document answers.
              </p>
            </div>


{/* WEB DEVELOPMENT */}
<div className="home-about-card">
  <span>💻</span>

  <h4>Modern Web Development</h4>

  <p>
    Built with modern frontend and backend
    technologies for a responsive and seamless
    user experience.
  </p>
</div>
           




            {/* CHAT HISTORY */}
            <div className="home-about-card">
              <span>🧠</span>

              <h4>Chat History</h4>

              <p>
                Save, manage and revisit previous
                conversations whenever you need.
              </p>
            </div>




{/* RESPONSIVE DESIGN */}
<div className="home-about-card">
  <span>📱</span>

  <h4>Responsive Design</h4>

  <p>
    Creating clean, adaptive and user-friendly
    interfaces that provide a smooth experience
    across desktops, tablets and mobile devices.
  </p>
</div>



            {/* AUTHENTICATION */}
            <div className="home-about-card">
              <span>🔐</span>

              <h4>Secure Authentication</h4>

              <p>
                User registration, login and protected
                application access.
              </p>
            </div>

            {/* IMAGE GENERATION */}
            <div className="home-about-card">
              <span>🎨</span>

              <h4>AI Image Generation</h4>

              <p>
                Generate images using AI from your
                creative prompts.
              </p>
            </div>

            {/* STREAMING */}
            <div className="home-about-card">
              <span>💬</span>

              <h4>Streaming Responses</h4>

              <p>
                Receive AI responses progressively
                for a responsive chat experience.
              </p>
            </div>

            {/* CUSTOMIZATION */}
            <div className="home-about-card">
              <span>💎</span>

              <h4>Theme Customization</h4>

              <p>
                Personalize your workspace with
                dark and light appearance settings.
              </p>
            </div>

            

            
            {/* AI MODELS */}
            <div className="home-about-card">
              <span>⚡</span>

              <h4>Multiple AI Models</h4>

              <p>
                Choose available Gemini models to
                customize your AI experience.
              </p>
            </div>

            {/* USER PREFERENCES */}
            <div className="home-about-card">
              <span>⚙️</span>

              <h4>Personalized Settings</h4>

              <p>
                Manage your account and save your
                preferred AI model.
              </p>
            </div>

          </div>

        </div>

        {/* CALL TO ACTION */}
        <div className="home-about-cta">

          <h3>Ready to experience smarter AI?</h3>

          <p>
            Start exploring a smarter way to think,
            learn and work with information.
          </p>

          <button
            className="home-get-started"
            onClick={onSignUp}
          >
            Start Your Journey →
          </button>

        </div>

      </section>

      {/* FOOTER */}
      <footer className="home-footer">

        <a href="/" className="home-logo">
          Sigma Prime AI<span>.</span>
        </a>

        <p>
          Your intelligence, amplified by AI.
        </p>

        <span className="home-copyright">
          © {new Date().getFullYear()} Sigma Prime AI.
          All rights reserved.
        </span>

      </footer>

    </div>
  );
}

export default Home;