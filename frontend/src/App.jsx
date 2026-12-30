

import {
  useState,
  useEffect,
  lazy,
  Suspense
} from "react";

// ======================================
// LAZY-LOADED COMPONENTS
// ======================================

const Sidebar = lazy(() => import("./components/Sidebar"));
const ChatWindow = lazy(() => import("./components/ChatWindow"));
const Auth = lazy(() => import("./components/Auth"));
const Home = lazy(() => import("./components/Home"));

// ======================================
// API SERVICES
// ======================================

import {
  checkBackend,
  sendChatMessage,
  askDocument,
  createChat,
  getAllChats,
  getChatById,
  saveChatMessage,
  deleteChat,
  renameChat,
  getToken,
  getCurrentUser,
  logoutUser,
  getAvailableModels,
  updatePreferredModel
} from "./services/api";

// ======================================
// APP COMPONENT
// ======================================

function App() {

  // ======================================
  // LOADING FALLBACK
  // ======================================

  const loadingFallback = (
    <div className="app-loading">
      <h2>Loading Sigma Prime AI...</h2>
    </div>
  );

  // ======================================
  // AUTHENTICATION
  // ======================================

  const [user, setUser] = useState(() =>
    getToken() ? getCurrentUser() : null
  );

  const [authMode, setAuthMode] = useState(null);

  // ======================================
  // CHAT STATE
  // ======================================

  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);

  const [backendStatus, setBackendStatus] = useState("checking");
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);

  // ======================================
  // PAGE NAVIGATION
  // ======================================

  const [showSettings, setShowSettings] = useState(false);
  const [showAccount, setShowAccount] = useState(false);

  // ======================================
  // THEME SETTINGS
  // ======================================

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("sigmagpt_theme") || "dark";
  });

  // ======================================
  // AI MODEL SETTINGS
  // ======================================

  const [availableModels, setAvailableModels] = useState([]);

  const [preferredModel, setPreferredModel] = useState(
    () => getCurrentUser()?.preferredModel || ""
  );

  const [isLoadingModels, setIsLoadingModels] = useState(false);
  const [isSavingModel, setIsSavingModel] = useState(false);

  const [modelError, setModelError] = useState("");
  const [modelSuccess, setModelSuccess] = useState("");

  // ======================================
  // SAVE THEME PREFERENCE
  // ======================================

  useEffect(() => {
    localStorage.setItem("sigmagpt_theme", theme);
  }, [theme]);

  // ======================================
  // LOAD AVAILABLE AI MODELS
  // ======================================

  useEffect(() => {
    if (!user) return;

    let cancelled = false;

    async function loadModels() {
      setIsLoadingModels(true);
      setModelError("");

      try {
        const data = await getAvailableModels();

        if (cancelled) return;

        setAvailableModels(data.models || []);

        const savedModel =
          data.preferredModel ||
          user.preferredModel ||
          "";

        setPreferredModel(savedModel);

      } catch (error) {
        console.error("Load AI models error:", error);

        if (!cancelled) {
          setModelError(
            error.message || "Failed to load available AI models."
          );
        }

      } finally {
        if (!cancelled) {
          setIsLoadingModels(false);
        }
      }
    }

    loadModels();

    return () => {
      cancelled = true;
    };
  }, [user]);

  // ======================================
  // UPDATE PREFERRED AI MODEL
  // ======================================

  async function handleModelChange(event) {
    const selectedModel = event.target.value;

    if (!selectedModel || selectedModel === preferredModel) {
      return;
    }

    setIsSavingModel(true);
    setModelError("");
    setModelSuccess("");

    try {
      const data = await updatePreferredModel(selectedModel);

      setPreferredModel(data.preferredModel);

      setUser((previousUser) => ({
        ...previousUser,
        preferredModel: data.preferredModel
      }));

      setModelSuccess(
        "AI model preference saved successfully."
      );

    } catch (error) {
      console.error("Update AI model error:", error);

      setModelError(
        error.message || "Failed to update AI model."
      );

    } finally {
      setIsSavingModel(false);
    }
  }

  // ======================================
  // AUTHENTICATION SUCCESS
  // ======================================

  function handleAuthSuccess(authenticatedUser) {
    setChats([]);
    setActiveChatId(null);

    setUser(authenticatedUser);
    setAuthMode(null);

    setShowSettings(false);
    setShowAccount(false);

    setPreferredModel(
      authenticatedUser.preferredModel || ""
    );
  }

  // ======================================
  // RETURN TO HOME
  // ======================================

  function handleBackToHome() {
    setAuthMode(null);
  }

  // ======================================
  // LOGOUT
  // ======================================

  function handleLogout() {
    logoutUser();

    setUser(null);
    setChats([]);
    setActiveChatId(null);

    setIsLoading(false);
    setBackendStatus("checking");

    setShowSettings(false);
    setShowAccount(false);
    setAuthMode(null);

    setAvailableModels([]);
    setPreferredModel("");

    setModelError("");
    setModelSuccess("");
  }

  // ======================================
  // LOAD SAVED CONVERSATIONS
  // ======================================

  useEffect(() => {
    if (!user) return;

    let cancelled = false;

    async function initializeApp() {
      setIsInitializing(true);

      try {
        await checkBackend();

        if (cancelled) return;

        setBackendStatus("connected");

        const savedChats = await getAllChats();

        if (cancelled) return;

        const formattedChats = savedChats.map((chat) => ({
          id: chat._id,
          title: chat.title,
          messages: []
        }));

        setChats(formattedChats);

        if (formattedChats.length > 0) {
          const latestChat = await getChatById(
            formattedChats[0].id
          );

          if (cancelled) return;

          setChats((prev) =>
            prev.map((chat) =>
              chat.id === latestChat._id
                ? {
                    ...chat,
                    title: latestChat.title,
                    messages: latestChat.messages
                  }
                : chat
            )
          );

          setActiveChatId(latestChat._id);

        } else {
          const newChat = await createChat("New Conversation");

          if (cancelled) return;

          setChats([
            {
              id: newChat._id,
              title: newChat.title,
              messages: []
            }
          ]);

          setActiveChatId(newChat._id);
        }

      } catch (error) {
        console.error("App initialization error:", error);

        if (!cancelled) {
          setBackendStatus("disconnected");
        }

      } finally {
        if (!cancelled) {
          setIsInitializing(false);
        }
      }
    }

    initializeApp();

    return () => {
      cancelled = true;
    };
  }, [user]);

  // ======================================
  // ACTIVE CHAT
  // ======================================

  const activeChat = chats.find(
    (chat) => chat.id === activeChatId
  );

  // ======================================
  // CREATE NEW CHAT
  // ======================================

  async function handleNewChat() {
    setShowSettings(false);
    setShowAccount(false);

    try {
      const newChat = await createChat("New Conversation");

      const formattedChat = {
        id: newChat._id,
        title: newChat.title,
        messages: []
      };

      setChats((prev) => [formattedChat, ...prev]);

      setActiveChatId(newChat._id);

    } catch (error) {
      console.error("Create chat error:", error);

      alert("Failed to create a new chat.");
    }
  }

  // ======================================
  // DELETE CHAT
  // ======================================

  async function handleDeleteChat(chatId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this conversation?"
    );

    if (!confirmed) return;

    try {
      await deleteChat(chatId);

      const remainingChats = chats.filter(
        (chat) => chat.id !== chatId
      );

      setChats(remainingChats);

      if (activeChatId === chatId) {
        if (remainingChats.length > 0) {
          const nextChat = await getChatById(
            remainingChats[0].id
          );

          setChats((prev) =>
            prev.map((chat) =>
              chat.id === nextChat._id
                ? {
                    ...chat,
                    title: nextChat.title,
                    messages: nextChat.messages
                  }
                : chat
            )
          );

          setActiveChatId(nextChat._id);

        } else {
          const newChat = await createChat("New Conversation");

          setChats([
            {
              id: newChat._id,
              title: newChat.title,
              messages: []
            }
          ]);

          setActiveChatId(newChat._id);
        }
      }

    } catch (error) {
      console.error("Delete chat error:", error);

      alert("Failed to delete conversation.");
    }
  }

  // ======================================
  // ADD MESSAGE
  // ======================================

  function addMessage(chatId, message) {
    setChats((prevChats) =>
      prevChats.map((chat) => {
        if (chat.id !== chatId) return chat;

        const isFirstUserMessage =
          chat.messages.length === 0 &&
          message.role === "user";

        return {
          ...chat,

          title: isFirstUserMessage
            ? message.content.trim().slice(0, 30)
            : chat.title,

          messages: [...chat.messages, message]
        };
      })
    );
  }

  // ======================================
  // GENERATE IMAGE CALLBACK
  // ======================================

  
  // ======================================
  // GENERATE IMAGE CALLBACK
  // ======================================

  function handleImageGenerated({ prompt, image }) {
    if (!activeChatId || !image?.data || !image?.fileId) {
      console.error("Generated image is missing data or file ID.");
      return;
    }

    const imageMessage = {
      id: `image-${image.fileId}`,
      role: "assistant",
      content: `Generated image: ${prompt}`,
      image: {
        fileId: image.fileId,
        mimeType: image.mimeType || "image/jpeg",
        data: image.data
      }
    };

    addMessage(activeChatId, imageMessage);
  }


  // ======================================
  // UPDATE STREAMING MESSAGE
  // ======================================

  function updateStreamingMessage(chatId, messageId, chunk) {
    setChats((prevChats) =>
      prevChats.map((chat) => {
        if (chat.id !== chatId) return chat;

        return {
          ...chat,

          messages: chat.messages.map((message) =>
            message.id === messageId
              ? {
                  ...message,
                  content: message.content + chunk
                }
              : message
          )
        };
      })
    );
  }

  // ======================================
  // SEND MESSAGE
  // ======================================

  async function handleSendMessage(content) {
    if (!content.trim() || !activeChatId || isLoading) {
      return;
    }

    const chatId = activeChatId;

    const userMessage = {
      id: Date.now(),
      role: "user",
      content
    };

    addMessage(chatId, userMessage);

    setIsLoading(true);

    try {
      const savedChat = await saveChatMessage(
        chatId,
        "user",
        content
      );

      if (savedChat) {
        setChats((prev) =>
          prev.map((chat) =>
            chat.id === chatId
              ? {
                  ...chat,
                  title: savedChat.title
                }
              : chat
          )
        );
      }

      let data;
      let isPdfResponse = false;

      try {
        data = await askDocument(content, chatId);
        isPdfResponse = true;

      } catch (error) {
        if (
          error.status === 404 &&
          error.message.includes("No PDF uploaded")
        ) {
          isPdfResponse = false;

        } else {
          throw error;
        }
      }

      let answer;

      if (isPdfResponse) {
        answer = data.answer;

        if (!answer) {
          throw new Error(
            "PDF assistant returned an empty response."
          );
        }

        addMessage(chatId, {
          id: Date.now() + 1,
          role: "assistant",
          content: answer
        });

      } else {
        const assistantMessageId = Date.now() + 1;

        addMessage(chatId, {
          id: assistantMessageId,
          role: "assistant",
          content: ""
        });

        data = await sendChatMessage(
          content,
          chatId,
          (chunk) => {
            updateStreamingMessage(
              chatId,
              assistantMessageId,
              chunk
            );
          }
        );

        answer = data.reply;

        if (!answer) {
          throw new Error(
            "Gemini returned an empty response."
          );
        }
      }

      await saveChatMessage(
        chatId,
        "assistant",
        answer
      );

    } catch (error) {
      console.error("Message error:", error);

      addMessage(chatId, {
        id: Date.now() + 2,
        role: "assistant",
        content: `Error: ${error.message}`
      });

    } finally {
      setIsLoading(false);
    }
  }

  // ======================================
  // SELECT CHAT
  // ======================================

  async function handleSelectChat(chatId) {
    setShowSettings(false);
    setShowAccount(false);

    try {
      const chat = await getChatById(chatId);

      setChats((prev) =>
        prev.map((item) =>
          item.id === chatId
            ? {
                ...item,
                title: chat.title,
                messages: chat.messages
              }
            : item
        )
      );

      setActiveChatId(chatId);

    } catch (error) {
      console.error("Load chat error:", error);

      alert("Failed to load conversation.");
    }
  }

  // ======================================
  // RENAME CHAT
  // ======================================

  async function handleRenameChat(chatId, newTitle) {
    try {
      const updatedChat = await renameChat(
        chatId,
        newTitle
      );

      setChats((prev) =>
        prev.map((chat) =>
          chat.id === chatId
            ? {
                ...chat,
                title: updatedChat.title
              }
            : chat
        )
      );

    } catch (error) {
      console.error("Rename chat error:", error);

      alert("Failed to rename conversation.");
    }
  }

  // ======================================
  // PUBLIC HOME AND AUTHENTICATION
  // ======================================

  if (!user) {
    if (authMode) {
      return (
        <Suspense fallback={loadingFallback}>
          <Auth
            initialMode={authMode}
            onAuthSuccess={handleAuthSuccess}
            onBack={handleBackToHome}
          />
        </Suspense>
      );
    }

    return (
      <Suspense fallback={loadingFallback}>
        <Home
          onLogin={() => setAuthMode("login")}
          onSignUp={() => setAuthMode("signup")}
        />
      </Suspense>
    );
  }

  // ======================================
  // INITIALIZATION SCREEN
  // ======================================

  if (isInitializing) {
    return (
      <div className="app-loading">
        <h2>Loading Sigma Prime AI...</h2>
      </div>
    );
  }

  // ======================================
  // MAIN APPLICATION
  // ======================================

  return (
    <div className={`app theme-${theme}`}>

      <Suspense fallback={loadingFallback}>

        <Sidebar
          chats={chats}
          activeChatId={activeChatId}
          onNewChat={handleNewChat}
          onSelectChat={handleSelectChat}
          onDeleteChat={handleDeleteChat}
          onRenameChat={handleRenameChat}
          onLogout={handleLogout}
          onOpenSettings={() => {
            setShowAccount(false);
            setShowSettings(true);
          }}
          onOpenAccount={() => {
            setShowSettings(false);
            setShowAccount(true);
          }}
        />

        {/* ACCOUNT DETAILS PAGE */}

        {showAccount ? (
          <main className="settings-page">

            <div className="settings-header">
              <h1>Account Details</h1>

              <p>
                View your Sigma Prime AI account information.
              </p>
            </div>

            <div className="settings-content">

              <h2>Personal Information</h2>

              <div className="settings-item">
                <div>
                  <h3>Full Name</h3>
                  <p>{user.name || "Not available"}</p>
                </div>
              </div>

              <div className="settings-item">
                <div>
                  <h3>Email Address</h3>
                  <p>{user.email || "Not available"}</p>
                </div>
              </div>

              <button
                className="settings-back-btn"
                onClick={() => setShowAccount(false)}
              >
                Back to Chat
              </button>

            </div>

          </main>

        ) : showSettings ? (

          /* SETTINGS PAGE */

          <main className="settings-page">

            <div className="settings-header">
              <h1>Settings</h1>

              <p>
                Customize your Sigma Prime AI experience.
              </p>
            </div>

            <div className="settings-content">

              <h2>General Settings</h2>

              <p>
                Personalize your application preferences.
              </p>

              {/* APPEARANCE */}

              <div className="settings-item">
                <div>
                  <h3>Appearance</h3>

                  <p>
                    Choose your preferred application theme.
                  </p>

                  <div className="theme-options">

                    <button
                      className={
                        theme === "dark"
                          ? "theme-option active"
                          : "theme-option"
                      }
                      onClick={() => setTheme("dark")}
                    >
                      🌙 Dark Mode
                    </button>

                    <button
                      className={
                        theme === "light"
                          ? "theme-option active"
                          : "theme-option"
                      }
                      onClick={() => setTheme("light")}
                    >
                      ☀️ Light Mode
                    </button>

                  </div>
                </div>
              </div>

              {/* AI MODEL */}

              <div className="settings-item">
                <div>
                  <h3>AI Model</h3>

                  <p>
                    Choose which Gemini model Sigma Prime AI should use
                    for your conversations and PDF questions.
                  </p>

                  {isLoadingModels ? (
                    <p>Loading available models...</p>
                  ) : (
                    <select
                      value={preferredModel}
                      onChange={handleModelChange}
                      disabled={
                        isSavingModel ||
                        availableModels.length === 0
                      }
                      className="model-select"
                    >
                      <option value="" disabled>
                        Select an AI model
                      </option>

                      {availableModels.map((model) => (
                        <option
                          key={model.id}
                          value={model.id}
                        >
                          {model.name}
                        </option>
                      ))}
                    </select>
                  )}

                  {isSavingModel && (
                    <p>Saving your model preference...</p>
                  )}

                  {modelError && (
                    <p className="settings-error">
                      {modelError}
                    </p>
                  )}

                  {modelSuccess && (
                    <p className="settings-success">
                      {modelSuccess}
                    </p>
                  )}
                </div>
              </div>

              <button
                className="settings-back-btn"
                onClick={() => setShowSettings(false)}
              >
                Back to Chat
              </button>

            </div>
          </main>

        ) : (

          /* CHAT WINDOW */

          <ChatWindow
            messages={activeChat?.messages || []}
            onSendMessage={handleSendMessage}
            onImageGenerated={handleImageGenerated}
            backendStatus={backendStatus}
            isLoading={isLoading}
            chatTitle={activeChat?.title || "New Conversation"}
            chatId={activeChatId}
          />

        )}

      </Suspense>

    </div>
  );
}

export default App;
