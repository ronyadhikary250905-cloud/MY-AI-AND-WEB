

// const API_URL = "http://localhost:5000";

// // ======================================
// // AUTHENTICATION HELPERS
// // ======================================

// // Get saved authentication token
// export function getToken() {
//   return localStorage.getItem("sigmagpt_token");
// }

// // Save login information
// function saveAuthData(data) {
//   localStorage.setItem("sigmagpt_token", data.token);
//   localStorage.setItem(
//     "sigmagpt_user",
//     JSON.stringify(data.user)
//   );
// }

// // Get logged-in user
// export function getCurrentUser() {
//   const user = localStorage.getItem("sigmagpt_user");

//   return user ? JSON.parse(user) : null;
// }


// // ======================================
// // AI MODEL PREFERENCES
// // ======================================

// // Get available Gemini models
// export async function getAvailableModels() {
//   const response = await fetch(
//     `${API_URL}/api/auth/models`,
//     {
//       headers: getAuthHeaders()
//     }
//   );

//   const data = await response.json();

//   if (!response.ok) {
//     throw new Error(
//       data.message || "Failed to get available AI models"
//     );
//   }

//   return data;
// }

// // Update preferred Gemini model
// export async function updatePreferredModel(model) {
//   const response = await fetch(
//     `${API_URL}/api/auth/model`,
//     {
//       method: "PUT",
//       headers: getAuthHeaders({
//         "Content-Type": "application/json"
//       }),
//       body: JSON.stringify({ model })
//     }
//   );

//   const data = await response.json();

//   if (!response.ok) {
//     throw new Error(
//       data.message || "Failed to update AI model"
//     );
//   }

//   // Update locally saved user information
//   const currentUser = getCurrentUser();

//   if (currentUser) {
//     localStorage.setItem(
//       "sigmagpt_user",
//       JSON.stringify({
//         ...currentUser,
//         preferredModel: data.preferredModel
//       })
//     );
//   }

//   return data;
// }


// // Logout
// export function logoutUser() {
//   localStorage.removeItem("sigmagpt_token");
//   localStorage.removeItem("sigmagpt_user");
// }

// // Automatically attach JWT token to protected requests
// function getAuthHeaders(extraHeaders = {}) {
//   const token = getToken();

//   return {
//     ...extraHeaders,
//     ...(token ? { Authorization: `Bearer ${token}` } : {})
//   };
// }

// // ======================================
// // REGISTER USER
// // ======================================

// export async function registerUser(name, email, password) {
//   const response = await fetch(`${API_URL}/api/auth/register`, {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json"
//     },
//     body: JSON.stringify({
//       name,
//       email,
//       password
//     })
//   });

//   const data = await response.json();

//   if (!response.ok) {
//     throw new Error(data.message || "Registration failed");
//   }

//   saveAuthData(data);

//   return data;
// }

// // ======================================
// // LOGIN USER
// // ======================================

// export async function loginUser(email, password) {
//   const response = await fetch(`${API_URL}/api/auth/login`, {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json"
//     },
//     body: JSON.stringify({
//       email,
//       password
//     })
//   });

//   const data = await response.json();

//   if (!response.ok) {
//     throw new Error(data.message || "Login failed");
//   }

//   saveAuthData(data);

//   return data;
// }

// // ======================================
// // BACKEND CONNECTION
// // ======================================

// export async function checkBackend() {
//   const response = await fetch(`${API_URL}/api/health`);

//   if (!response.ok) {
//     throw new Error("Backend connection failed");
//   }

//   return response.json();
// }

// // ======================================
// // GEMINI STREAMING CHAT
// // ======================================

// export async function sendChatMessage(message, chatId, onChunk) {
//   const response = await fetch(`${API_URL}/api/chat`, {
//     method: "POST",
//     headers: getAuthHeaders({
//       "Content-Type": "application/json"
//     }),
//     body: JSON.stringify({
//       message,
//       chatId
//     })
//   });

//   if (!response.ok) {
//     const data = await response.json();
//     throw new Error(data.message || "AI request failed");
//   }

//   if (!response.body) {
//     throw new Error("Streaming is not supported by this browser.");
//   }

//   const reader = response.body.getReader();
//   const decoder = new TextDecoder();

//   let fullResponse = "";

//   try {
//     while (true) {
//       const { done, value } = await reader.read();

//       if (done) break;

//       const chunk = decoder.decode(value, {
//         stream: true
//       });

//       if (chunk) {
//         fullResponse += chunk;

//         if (onChunk) {
//           onChunk(chunk);
//         }
//       }
//     }

//     const remaining = decoder.decode();

//     if (remaining) {
//       fullResponse += remaining;

//       if (onChunk) {
//         onChunk(remaining);
//       }
//     }

//   } catch (error) {
//     console.error("Stream reading error:", error);

//     throw new Error(
//       "Gemini streaming failed: " + error.message
//     );

//   } finally {
//     reader.releaseLock();
//   }

//   if (!fullResponse.trim()) {
//     throw new Error("Gemini returned an empty response.");
//   }

//   return {
//     success: true,
//     reply: fullResponse
//   };
// }

// // ======================================
// // PDF UPLOAD
// // ======================================

// export async function uploadDocument(file, chatId) {
//   if (!chatId) {
//     throw new Error("Please select a conversation before uploading a PDF.");
//   }

//   const formData = new FormData();

//   formData.append("file", file);
//   formData.append("chatId", chatId);

//   const response = await fetch(`${API_URL}/api/documents`, {
//     method: "POST",
//     headers: getAuthHeaders(),
//     body: formData
//   });

//   const data = await response.json();

//   if (!response.ok) {
//     throw new Error(data.message || "PDF upload failed");
//   }

//   return data;
// }

// // ======================================
// // ASK QUESTIONS USING PDF (RAG)
// // ======================================

// export async function askDocument(question, chatId) {
//   const response = await fetch(`${API_URL}/api/documents/ask`, {
//     method: "POST",
//     headers: getAuthHeaders({
//       "Content-Type": "application/json"
//     }),
//     body: JSON.stringify({
//       question,
//       chatId
//     })
//   });

//   const data = await response.json();

//   if (!response.ok) {
//     const error = new Error(
//       data.message || "PDF question failed"
//     );

//     error.status = response.status;

//     throw error;
//   }

//   return data;
// }

// // ======================================
// // CHAT HISTORY APIs
// // ======================================

// export async function createChat(title = "New Conversation") {
//   const response = await fetch(`${API_URL}/api/chat-history`, {
//     method: "POST",
//     headers: getAuthHeaders({
//       "Content-Type": "application/json"
//     }),
//     body: JSON.stringify({ title })
//   });

//   const data = await response.json();

//   if (!response.ok) {
//     throw new Error(data.message || "Failed to create chat");
//   }

//   return data.chat;
// }

// export async function getAllChats() {
//   const response = await fetch(`${API_URL}/api/chat-history`, {
//     headers: getAuthHeaders()
//   });

//   const data = await response.json();

//   if (!response.ok) {
//     throw new Error(data.message || "Failed to get chats");
//   }

//   return data.chats;
// }

// export async function getChatById(chatId) {
//   const response = await fetch(
//     `${API_URL}/api/chat-history/${chatId}`,
//     {
//       headers: getAuthHeaders()
//     }
//   );

//   const data = await response.json();

//   if (!response.ok) {
//     throw new Error(data.message || "Failed to get chat");
//   }

//   return data.chat;
// }

// export async function saveChatMessage(chatId, role, content) {
//   const response = await fetch(
//     `${API_URL}/api/chat-history/${chatId}/messages`,
//     {
//       method: "POST",
//       headers: getAuthHeaders({
//         "Content-Type": "application/json"
//       }),
//       body: JSON.stringify({ role, content })
//     }
//   );

//   const data = await response.json();

//   if (!response.ok) {
//     throw new Error(data.message || "Failed to save message");
//   }

//   return data.chat;
// }

// // ======================================
// // RENAME CHAT
// // ======================================

// export async function renameChat(chatId, title) {
//   const response = await fetch(
//     `${API_URL}/api/chat-history/${chatId}`,
//     {
//       method: "PATCH",
//       headers: getAuthHeaders({
//         "Content-Type": "application/json"
//       }),
//       body: JSON.stringify({ title })
//     }
//   );

//   const data = await response.json();

//   if (!response.ok) {
//     throw new Error(data.message || "Failed to rename chat");
//   }

//   return data.chat;
// }

// // ======================================
// // DELETE CHAT
// // ======================================

// export async function deleteChat(chatId) {
//   const response = await fetch(
//     `${API_URL}/api/chat-history/${chatId}`,
//     {
//       method: "DELETE",
//       headers: getAuthHeaders()
//     }
//   );

//   const data = await response.json();

//   if (!response.ok) {
//     throw new Error(data.message || "Failed to delete chat");
//   }

//   return data;
// }




const API_URL =
  import.meta.env.VITE_API_URL ||
  "https://my-ai-and-web.onrender.com";

// ======================================
// AUTHENTICATION HELPERS
// ======================================

export function getToken() {
  return localStorage.getItem("sigmagpt_token");
}

function saveAuthData(data) {
  localStorage.setItem("sigmagpt_token", data.token);
  localStorage.setItem(
    "sigmagpt_user",
    JSON.stringify(data.user)
  );
}

export function getCurrentUser() {
  const user = localStorage.getItem("sigmagpt_user");

  return user ? JSON.parse(user) : null;
}

function getAuthHeaders(extraHeaders = {}) {
  const token = getToken();

  return {
    ...extraHeaders,
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

export function logoutUser() {
  localStorage.removeItem("sigmagpt_token");
  localStorage.removeItem("sigmagpt_user");
}

// ======================================
// AI MODEL PREFERENCES
// ======================================

export async function getAvailableModels() {
  const response = await fetch(
    `${API_URL}/api/auth/models`,
    {
      headers: getAuthHeaders()
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to get available AI models"
    );
  }

  return data;
}

export async function updatePreferredModel(model) {
  const response = await fetch(
    `${API_URL}/api/auth/model`,
    {
      method: "PUT",
      headers: getAuthHeaders({
        "Content-Type": "application/json"
      }),
      body: JSON.stringify({ model })
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to update AI model"
    );
  }

  const currentUser = getCurrentUser();

  if (currentUser) {
    localStorage.setItem(
      "sigmagpt_user",
      JSON.stringify({
        ...currentUser,
        preferredModel: data.preferredModel
      })
    );
  }

  return data;
}

// ======================================
// REGISTER USER
// ======================================

export async function registerUser(name, email, password) {
  const response = await fetch(`${API_URL}/api/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      name,
      email,
      password
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Registration failed");
  }

  saveAuthData(data);

  return data;
}

// ======================================
// LOGIN USER
// ======================================

export async function loginUser(email, password) {
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      email,
      password
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Login failed");
  }

  saveAuthData(data);

  return data;
}

// ======================================
// BACKEND CONNECTION
// ======================================

export async function checkBackend() {
  const response = await fetch(`${API_URL}/api/health`);

  if (!response.ok) {
    throw new Error("Backend connection failed");
  }

  return response.json();
}

// ======================================
// GEMINI STREAMING CHAT
// ======================================

export async function sendChatMessage(message, chatId, onChunk) {
  const response = await fetch(`${API_URL}/api/chat`, {
    method: "POST",
    headers: getAuthHeaders({
      "Content-Type": "application/json"
    }),
    body: JSON.stringify({
      message,
      chatId
    })
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.message || "AI request failed");
  }

  if (!response.body) {
    throw new Error("Streaming is not supported by this browser.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  let fullResponse = "";

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      const chunk = decoder.decode(value, {
        stream: true
      });

      if (chunk) {
        fullResponse += chunk;

        if (onChunk) {
          onChunk(chunk);
        }
      }
    }

    const remaining = decoder.decode();

    if (remaining) {
      fullResponse += remaining;

      if (onChunk) {
        onChunk(remaining);
      }
    }

  } catch (error) {
    console.error("Stream reading error:", error);

    throw new Error(
      "Gemini streaming failed: " + error.message
    );

  } finally {
    reader.releaseLock();
  }

  if (!fullResponse.trim()) {
    throw new Error("Gemini returned an empty response.");
  }

  return {
    success: true,
    reply: fullResponse
  };
}

// ======================================
// IMAGE GENERATION
// ======================================

export async function generateChatImage(prompt, chatId) {
  const response = await fetch(`${API_URL}/api/chat/image`, {
    method: "POST",
    headers: getAuthHeaders({
      "Content-Type": "application/json"
    }),
    body: JSON.stringify({
      prompt,
      chatId
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Image generation failed"
    );
  }

  if (!data.image?.data) {
    throw new Error("No image was returned.");
  }

  return data;
}

// ======================================
// RETRIEVE SAVED GENERATED IMAGE
// ======================================

export async function getGeneratedImage(chatId, fileId) {
  const response = await fetch(
    `${API_URL}/api/chat-history/${chatId}/images/${fileId}`,
    {
      headers: getAuthHeaders()
    }
  );

  if (!response.ok) {
    let message = "Failed to retrieve generated image.";

    try {
      const data = await response.json();
      message = data.message || message;
    } catch {
      // Response may contain non-JSON data
    }

    throw new Error(message);
  }

  const imageBlob = await response.blob();

  return URL.createObjectURL(imageBlob);
}

// ======================================
// PDF UPLOAD
// ======================================

export async function uploadDocument(file, chatId) {
  if (!chatId) {
    throw new Error("Please select a conversation before uploading a PDF.");
  }

  const formData = new FormData();

  formData.append("file", file);
  formData.append("chatId", chatId);

  const response = await fetch(`${API_URL}/api/documents`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: formData
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "PDF upload failed");
  }

  return data;
}

// ======================================
// ASK QUESTIONS USING PDF (RAG)
// ======================================

export async function askDocument(question, chatId) {
  const response = await fetch(`${API_URL}/api/documents/ask`, {
    method: "POST",
    headers: getAuthHeaders({
      "Content-Type": "application/json"
    }),
    body: JSON.stringify({
      question,
      chatId
    })
  });

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(
      data.message || "PDF question failed"
    );

    error.status = response.status;

    throw error;
  }

  return data;
}

// ======================================
// CHAT HISTORY APIs
// ======================================

export async function createChat(title = "New Conversation") {
  const response = await fetch(`${API_URL}/api/chat-history`, {
    method: "POST",
    headers: getAuthHeaders({
      "Content-Type": "application/json"
    }),
    body: JSON.stringify({ title })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to create chat");
  }

  return data.chat;
}

export async function getAllChats() {
  const response = await fetch(`${API_URL}/api/chat-history`, {
    headers: getAuthHeaders()
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to get chats");
  }

  return data.chats;
}

export async function getChatById(chatId) {
  const response = await fetch(
    `${API_URL}/api/chat-history/${chatId}`,
    {
      headers: getAuthHeaders()
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to get chat");
  }

  return data.chat;
}

export async function saveChatMessage(chatId, role, content) {
  const response = await fetch(
    `${API_URL}/api/chat-history/${chatId}/messages`,
    {
      method: "POST",
      headers: getAuthHeaders({
        "Content-Type": "application/json"
      }),
      body: JSON.stringify({ role, content })
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to save message");
  }

  return data.chat;
}

// ======================================
// RENAME CHAT
// ======================================

export async function renameChat(chatId, title) {
  const response = await fetch(
    `${API_URL}/api/chat-history/${chatId}`,
    {
      method: "PATCH",
      headers: getAuthHeaders({
        "Content-Type": "application/json"
      }),
      body: JSON.stringify({ title })
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to rename chat");
  }

  return data.chat;
}

// ======================================
// DELETE CHAT
// ======================================

export async function deleteChat(chatId) {
  const response = await fetch(
    `${API_URL}/api/chat-history/${chatId}`,
    {
      method: "DELETE",
      headers: getAuthHeaders()
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to delete chat");
  }

  return data;
}
