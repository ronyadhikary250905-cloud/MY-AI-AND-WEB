


import { useState, useRef, useEffect } from "react";

import {
  uploadDocument,
  generateChatImage
} from "../services/api.js";

import {
  Send,
  Sparkles,
  MessageSquare,
  ImagePlus,
  Upload,
  FileText,
  X,
  LoaderCircle
} from "lucide-react";

function ChatInput({
  onSendMessage,
  onImageGenerated,
  chatId
}) {

  const [message, setMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);

  const [uploading, setUploading] = useState(false);
  const [generatingImage, setGeneratingImage] = useState(false);

  const [uploadMessage, setUploadMessage] = useState("");
  const [imageMessage, setImageMessage] = useState("");

  const [imageMode, setImageMode] = useState(false);

  const fileInputRef = useRef(null);
  const activeChatIdRef = useRef(chatId);

  activeChatIdRef.current = chatId;

  useEffect(() => {

    setSelectedFile(null);
    setUploadMessage("");
    setImageMessage("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

  }, [chatId]);

  async function handleSubmit(e) {

    e.preventDefault();

    const prompt = message.trim();

    if (!prompt) return;

    if (!imageMode) {

      onSendMessage(prompt);
      setMessage("");

      return;
    }

    if (!chatId) {
      setImageMessage("Please select or create a conversation first.");
      return;
    }

    if (generatingImage) return;

    const generatingChatId = chatId;

    try {

      setGeneratingImage(true);
      setImageMessage("");

      const result = await generateChatImage(
        prompt,
        generatingChatId
      );

      if (activeChatIdRef.current === generatingChatId) {

        if (onImageGenerated) {

          onImageGenerated({
            prompt,
            image: result.image
          });

          setMessage("");
          setImageMessage("Image generated successfully!");

        }

      }

    } catch (error) {

      if (activeChatIdRef.current === generatingChatId) {
        setImageMessage(error.message);
      }

    } finally {

      setGeneratingImage(false);

    }

  }

  async function handleFileUpload() {

    if (!selectedFile || !chatId) {
      setUploadMessage("Please select or create a chat first.");
      return;
    }

    const uploadingChatId = chatId;

    try {

      setUploading(true);
      setUploadMessage("");

      const result = await uploadDocument(
        selectedFile,
        uploadingChatId
      );

      if (activeChatIdRef.current === uploadingChatId) {

        setUploadMessage(
          `${result.file.originalName} uploaded successfully!`
        );

        setSelectedFile(null);

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }

      }

    } catch (error) {

      if (activeChatIdRef.current === uploadingChatId) {
        setUploadMessage(error.message);
      }

    } finally {

      setUploading(false);

    }

  }

  function handleFileChange(e) {

    const file = e.target.files?.[0];

    if (!file) return;

    if (file.type !== "application/pdf") {
      setUploadMessage("Please select a PDF file.");
      e.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setUploadMessage("PDF must be smaller than 10 MB.");
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
    setUploadMessage("");

  }

  function removeSelectedFile() {

    setSelectedFile(null);
    setUploadMessage("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

  }

  return (

    <div className="input-area">

      {/* MODE SELECTOR */}

      <div className="input-mode">

        <button
          type="button"
          className={`mode-btn ${!imageMode ? "active" : ""}`}
          onClick={() => {
            setImageMode(false);
            setImageMessage("");
          }}
          disabled={generatingImage}
        >
          <MessageSquare size={16} />
          Chat
        </button>

        <button
          type="button"
          className={`mode-btn ${imageMode ? "active" : ""}`}
          onClick={() => {
            setImageMode(true);
            setImageMessage("");
          }}
          disabled={generatingImage}
        >
          <Sparkles size={16} />
          Generate Image
        </button>

      </div>

      {/* MESSAGE INPUT */}

      <form
        className={`input-wrapper ${
          imageMode ? "image-mode-input" : ""
        }`}
        onSubmit={handleSubmit}
      >

        <textarea
          placeholder={
            imageMode
              ? "Describe the image you want to generate..."
              : "Ask Sigma Prime AI anything..."
          }
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
          rows="1"
          disabled={generatingImage}
        />

        <button
          type="submit"
          className={`send-btn ${
            imageMode ? "image-send-btn" : ""
          }`}
          disabled={!message.trim() || generatingImage}
          title={imageMode ? "Generate image" : "Send message"}
        >

          {generatingImage ? (
            <LoaderCircle size={19} className="spin" />
          ) : imageMode ? (
            <Sparkles size={19} />
          ) : (
            <Send size={19} />
          )}

        </button>

      </form>

      {/* IMAGE STATUS */}

      {imageMessage && (
        <div className={`input-status ${
          imageMessage.includes("successfully")
            ? "status-success"
            : "status-error"
        }`}>
          {imageMessage}
        </div>
      )}

      {generatingImage && (
        <div className="input-status status-loading">
          <LoaderCircle size={17} className="spin" />
          Creating your image...
        </div>
      )}

      {/* PDF UPLOAD */}

      <div className="document-upload">

        <input
          type="file"
          accept=".pdf,application/pdf"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden-file-input"
        />

        <button
          type="button"
          className="pdf-select-btn"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
        >
          <Upload size={17} />
          Upload PDF
        </button>

        {selectedFile && (

          <div className="selected-file">

            <FileText size={20} />

            <span className="selected-file-name">
              {selectedFile.name}
            </span>

            <button
              type="button"
              className="remove-file-btn"
              onClick={removeSelectedFile}
              disabled={uploading}
            >
              <X size={17} />
            </button>

            <button
              type="button"
              className="pdf-upload-confirm-btn"
              onClick={handleFileUpload}
              disabled={uploading}
            >
              {uploading ? "Uploading..." : "Upload"}
            </button>

          </div>

        )}

      </div>

      {uploadMessage && (
        <div className={`input-status ${
          uploadMessage.includes("successfully")
            ? "status-success"
            : "status-error"
        }`}>
          {uploadMessage}
        </div>
      )}

      <p className="disclaimer">
        Sigma Prime AI can make mistakes. Verify important information.
      </p>

    </div>

  );

}

export default ChatInput;