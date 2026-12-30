
// import { useEffect, useState } from "react";

// import ReactMarkdown from "react-markdown";
// import remarkGfm from "remark-gfm";
// import rehypeHighlight from "rehype-highlight";

// import { getGeneratedImage } from "../services/api";

// import "highlight.js/styles/github-dark.css";

// function Message({ message, chatId }) {
//   const isUser = message.role === "user";

//   const [savedImageUrl, setSavedImageUrl] = useState(null);
//   const [imageLoading, setImageLoading] = useState(false);
//   const [imageError, setImageError] = useState(false);

//   const imageFileId = message.image?.fileId;

//   // Immediately display newly generated images
//   const imageSrc = message.image?.data
//     ? `data:${message.image.mimeType || "image/jpeg"};base64,${message.image.data}`
//     : savedImageUrl;

//   const imageAlt = message.content
//     ?.replace(/^Generated image:\s*/, "")
//     || "Generated image";

//   // ======================================
//   // LOAD SAVED IMAGE FROM GRIDFS
//   // ======================================

//   useEffect(() => {
//     let active = true;
//     let objectUrl = null;

//     async function loadSavedImage() {
//       if (
//         !imageFileId ||
//         message.image?.data ||
//         !chatId
//       ) {
//         setSavedImageUrl(null);
//         setImageLoading(false);
//         return;
//       }

//       try {
//         setImageLoading(true);
//         setImageError(false);

//         objectUrl = await getGeneratedImage(
//           chatId,
//           imageFileId
//         );

//         if (active) {
//           setSavedImageUrl(objectUrl);
//         } else {
//           URL.revokeObjectURL(objectUrl);
//         }

//       } catch (error) {
//         console.error("Saved image loading error:", error);

//         if (active) {
//           setImageError(true);
//         }

//       } finally {
//         if (active) {
//           setImageLoading(false);
//         }
//       }
//     }

//     loadSavedImage();

//     return () => {
//       active = false;

//       if (objectUrl) {
//         URL.revokeObjectURL(objectUrl);
//       }
//     };
//   }, [chatId, imageFileId, message.image?.data]);

//   return (
//     <div
//       className={`message ${
//         isUser ? "user-message" : "assistant-message"
//       }`}
//     >
//       <div className="message-avatar">
//         {isUser ? "You" : "AI"}
//       </div>

//       <div className="message-content">

//         {/* MESSAGE TEXT */}

//         {isUser ? (
//           <p>{message.content}</p>
//         ) : (
//           message.content && (
//             <div className="message-markdown">
//               <ReactMarkdown
//                 remarkPlugins={[remarkGfm]}
//                 rehypePlugins={[rehypeHighlight]}
//               >
//                 {message.content}
//               </ReactMarkdown>
//             </div>
//           )
//         )}

//         {/* GENERATED IMAGE */}

//         {(imageSrc || imageLoading || imageError) && (
//           <div className="generated-image">

//             {imageLoading && (
//               <p style={{ marginTop: "12px", color: "#aaa" }}>
//                 Loading generated image...
//               </p>
//             )}

//             {imageError && (
//               <p style={{ marginTop: "12px", color: "#f87171" }}>
//                 Unable to load this generated image.
//               </p>
//             )}

//             {imageSrc && (
//               <img
//                 src={imageSrc}
//                 alt={imageAlt}
//                 loading="eager"
//                 onLoad={(event) => {
//                   event.currentTarget.scrollIntoView({
//                     behavior: "smooth",
//                     block: "end"
//                   });
//                 }}
//                 style={{
//                   display: "block",
//                   width: "min(100%, 640px)",
//                   height: "auto",
//                   borderRadius: "12px",
//                   marginTop: "12px"
//                 }}
//               />
//             )}

//           </div>
//         )}

//       </div>
//     </div>
//   );
// }

// export default Message;


import { useEffect, useState } from "react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

import { Bot, UserRound, Download } from "lucide-react";

import { getGeneratedImage } from "../services/api";

import "highlight.js/styles/github-dark.css";

function Message({ message, chatId }) {

  const isUser = message.role === "user";

  const [savedImageUrl, setSavedImageUrl] = useState(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageError, setImageError] = useState(false);

  const imageFileId = message.image?.fileId;

  const imageSrc = message.image?.data
    ? `data:${message.image.mimeType || "image/jpeg"};base64,${message.image.data}`
    : savedImageUrl;

  const imageAlt = message.content
    ?.replace(/^Generated image:\s*/, "")
    || "Generated image";

  useEffect(() => {

    let active = true;
    let objectUrl = null;

    async function loadSavedImage() {

      if (!imageFileId || message.image?.data || !chatId) {
        setSavedImageUrl(null);
        setImageLoading(false);
        return;
      }

      try {

        setImageLoading(true);
        setImageError(false);

        objectUrl = await getGeneratedImage(
          chatId,
          imageFileId
        );

        if (active) {
          setSavedImageUrl(objectUrl);
        } else {
          URL.revokeObjectURL(objectUrl);
        }

      } catch (error) {

        console.error(error);

        if (active) {
          setImageError(true);
        }

      } finally {

        if (active) {
          setImageLoading(false);
        }

      }

    }

    loadSavedImage();

    return () => {

      active = false;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }

    };

  }, [chatId, imageFileId, message.image?.data]);

  return (

    <div className={`message ${
      isUser ? "user-message" : "assistant-message"
    }`}>

      <div className={`message-avatar ${
        isUser ? "user-avatar" : "ai-avatar"
      }`}>

        {isUser
          ? <UserRound size={19} />
          : <Bot size={20} />
        }

      </div>

      <div className="message-content">

        {isUser ? (

          <div className="user-message-text">
            {message.content}
          </div>

        ) : (

          message.content && (

            <div className="message-markdown">

              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight]}
              >
                {message.content}
              </ReactMarkdown>

            </div>

          )

        )}

        {/* GENERATED IMAGE */}

        {(imageSrc || imageLoading || imageError) && (

          <div className="generated-image">

            {imageLoading && (
              <p>Loading generated image...</p>
            )}

            {imageError && (
              <p className="image-error">
                Unable to load this generated image.
              </p>
            )}

            {imageSrc && (

              <div className="generated-image-wrapper">

                <img
                  src={imageSrc}
                  alt={imageAlt}
                  loading="eager"
                />

                <a
                  href={imageSrc}
                  download="sigma-prime-generated-image.png"
                  className="image-download-btn"
                  title="Download image"
                >
                  <Download size={17} />
                </a>

              </div>

            )}

          </div>

        )}

      </div>

    </div>

  );
}

export default Message;