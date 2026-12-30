

// import { useState } from "react";

// function Sidebar({
//   chats,
//   activeChatId,
//   onNewChat,
//   onSelectChat,
//   onDeleteChat,
//   onRenameChat,
//   onLogout,
//   onOpenSettings,
//   onOpenAccount
// }) {
//   const [hoveredChatId, setHoveredChatId] = useState(null);
//   const [editingChatId, setEditingChatId] = useState(null);
//   const [newTitle, setNewTitle] = useState("");

//   function handleDelete(event, chatId) {
//     event.stopPropagation();
//     onDeleteChat(chatId);
//   }

//   function startRename(event, chat) {
//     event.stopPropagation();
//     setEditingChatId(chat.id);
//     setNewTitle(chat.title || "");
//   }

//   function cancelRename() {
//     setEditingChatId(null);
//     setNewTitle("");
//   }

//   function saveRename(event, chatId) {
//     event.preventDefault();
//     event.stopPropagation();

//     const trimmedTitle = newTitle.trim();

//     if (!trimmedTitle) return;

//     if (trimmedTitle.length > 60) {
//       alert("Chat title cannot exceed 60 characters.");
//       return;
//     }

//     onRenameChat(chatId, trimmedTitle);
//     cancelRename();
//   }

//   function handleLogout() {
//     const confirmed = window.confirm(
//       "Are you sure you want to logout?"
//     );

//     if (confirmed && onLogout) {
//       onLogout();
//     }
//   }

//   return (
//     <aside className="sidebar">

//       {/* Sigma Prime AI Branding */}
//       <div className="logo">
//         <h2>
//           Sigma Prime <span>AI</span>
//         </h2>
//       </div>

//       <button
//         className="new-chat-btn"
//         onClick={onNewChat}
//       >
//         + New Chat
//       </button>

//       {/* CHAT HISTORY */}
//       <div className="chat-history">
//         <h4>Recent Chats</h4>

//         {chats.length === 0 ? (
//           <p className="empty-history">
//             No conversations yet
//           </p>
//         ) : (
//           chats.map((chat) => (
//             <div
//               key={chat.id}
//               className={`chat-history-wrapper ${
//                 activeChatId === chat.id ? "active" : ""
//               }`}
//               onMouseEnter={() => setHoveredChatId(chat.id)}
//               onMouseLeave={() => setHoveredChatId(null)}
//             >
//               {editingChatId === chat.id ? (
//                 <form
//                   onSubmit={(event) => saveRename(event, chat.id)}
//                   className="rename-chat-form"
//                 >
//                   <input
//                     type="text"
//                     value={newTitle}
//                     onChange={(event) =>
//                       setNewTitle(event.target.value)
//                     }
//                     maxLength={60}
//                     autoFocus
//                     onKeyDown={(event) => {
//                       if (event.key === "Escape") {
//                         cancelRename();
//                       }
//                     }}
//                   />

//                   <button type="submit" title="Save title">
//                     ✓
//                   </button>

//                   <button
//                     type="button"
//                     onClick={cancelRename}
//                     title="Cancel"
//                   >
//                     ✕
//                   </button>
//                 </form>
//               ) : (
//                 <>
//                   <button
//                     className={`chat-history-item ${
//                       activeChatId === chat.id ? "active" : ""
//                     }`}
//                     onClick={() => onSelectChat(chat.id)}
//                     title={chat.title}
//                   >
//                     {chat.title || "New Conversation"}
//                   </button>

//                   <button
//                     className="rename-chat-btn"
//                     onClick={(event) =>
//                       startRename(event, chat)
//                     }
//                     title="Rename conversation"
//                     aria-label={`Rename ${chat.title}`}
//                     style={{
//                       opacity: hoveredChatId === chat.id ? 1 : 0
//                     }}
//                   >
//                     ✏
//                   </button>

//                   <button
//                     className="delete-chat-btn"
//                     onClick={(event) =>
//                       handleDelete(event, chat.id)
//                     }
//                     title="Delete conversation"
//                     aria-label={`Delete ${chat.title}`}
//                     style={{
//                       opacity: hoveredChatId === chat.id ? 1 : 0
//                     }}
//                   >
//                     🗑
//                   </button>
//                 </>
//               )}
//             </div>
//           ))
//         )}
//       </div>

//       {/* SIDEBAR FOOTER */}
//       <div className="sidebar-footer">

//         <button
//           className="sidebar-settings-btn"
//           onClick={onOpenSettings}
//         >
//           ⚙ Settings
//         </button>

//         <button
//           type="button"
//           className="sidebar-account-btn"
//           onClick={onOpenAccount}
//         >
//           👤 My Account
//         </button>

//         <button
//           className="logout-btn"
//           onClick={handleLogout}
//         >
//           ↪ Logout
//         </button>

//       </div>

//     </aside>
//   );
// }

// export default Sidebar;
import { useState } from "react";

import {
  Bot,
  Plus,
  MessageSquare,
  Pencil,
  Trash2,
  Settings,
  UserRound,
  LogOut,
  Check,
  X
} from "lucide-react";

function Sidebar({
  chats,
  activeChatId,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  onRenameChat,
  onLogout,
  onOpenSettings,
  onOpenAccount
}) {
  const [hoveredChatId, setHoveredChatId] = useState(null);
  const [editingChatId, setEditingChatId] = useState(null);
  const [newTitle, setNewTitle] = useState("");

  function handleDelete(event, chatId) {
    event.stopPropagation();

    if (window.confirm("Delete this conversation?")) {
      onDeleteChat(chatId);
    }
  }

  function startRename(event, chat) {
    event.stopPropagation();

    setEditingChatId(chat.id);
    setNewTitle(chat.title || "");
  }

  function cancelRename() {
    setEditingChatId(null);
    setNewTitle("");
  }

  function saveRename(event, chatId) {
    event.preventDefault();

    const title = newTitle.trim();

    if (!title) return;

    if (title.length > 60) {
      alert("Chat title cannot exceed 60 characters.");
      return;
    }

    onRenameChat(chatId, title);
    cancelRename();
  }

  function handleLogout() {
    if (window.confirm("Are you sure you want to logout?")) {
      onLogout?.();
    }
  }

  return (
    <aside className="sidebar">

      {/* BRAND */}

    {/* Sigma Prime AI Branding */}
<div className="logo">

  <div className="logo-icon">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="25"
      height="25"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="7" width="18" height="14" rx="3" />
      <path d="M12 3v4" />
      <path d="M9 3h6" />
      <path d="M8 13h.01" />
      <path d="M16 13h.01" />
      <path d="M9 17h6" />
    </svg>
  </div>

  <h2>
    Sigma Prime <span>AI</span>
  </h2>

</div>

      {/* NEW CHAT */}

      <button
        className="new-chat-btn"
        onClick={onNewChat}
      >
        <Plus size={19} />
        <span>New Chat</span>
      </button>

      {/* CHAT HISTORY */}

      <div className="chat-history">

        <div className="section-heading">
          <span>YOUR CONVERSATIONS</span>
          <span className="chat-count">{chats.length}</span>
        </div>

        {chats.length === 0 ? (

          <div className="empty-history">
            <MessageSquare size={25} />
            <p>No conversations yet</p>
          </div>

        ) : (

          chats.map((chat) => (

            <div
              key={chat.id}
              className={`chat-history-wrapper ${
                activeChatId === chat.id ? "active" : ""
              }`}
              onMouseEnter={() => setHoveredChatId(chat.id)}
              onMouseLeave={() => setHoveredChatId(null)}
            >

              {editingChatId === chat.id ? (

                <form
                  className="rename-chat-form"
                  onSubmit={(event) => saveRename(event, chat.id)}
                >

                  <input
                    value={newTitle}
                    onChange={(event) =>
                      setNewTitle(event.target.value)
                    }
                    maxLength={60}
                    autoFocus
                  />

                  <button type="submit" title="Save">
                    <Check size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={cancelRename}
                    title="Cancel"
                  >
                    <X size={16} />
                  </button>

                </form>

              ) : (

                <>

                  <button
                    className="chat-history-item"
                    onClick={() => onSelectChat(chat.id)}
                    title={chat.title}
                  >

                    <MessageSquare size={16} />

                    <span>
                      {chat.title || "New Conversation"}
                    </span>

                  </button>

                  <div className={`chat-actions ${
                    hoveredChatId === chat.id ? "visible" : ""
                  }`}>

                    <button
                      onClick={(event) => startRename(event, chat)}
                      title="Rename"
                    >
                      <Pencil size={14} />
                    </button>

                    <button
                      onClick={(event) =>
                        handleDelete(event, chat.id)
                      }
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>

                  </div>

                </>

              )}

            </div>

          ))

        )}

      </div>

      {/* SIDEBAR FOOTER */}

      <div className="sidebar-footer">

        <button
          className="sidebar-menu-btn"
          onClick={onOpenSettings}
        >
          <Settings size={18} />
          Settings
        </button>

        <button
          className="sidebar-menu-btn"
          onClick={onOpenAccount}
        >
          <UserRound size={18} />
          My Account
        </button>

        <button
          className="logout-btn"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          Logout
        </button>

        <p className="sidebar-version">
          Sigma Prime AI · Version 1.0
        </p>

      </div>

    </aside>
  );
}

export default Sidebar;