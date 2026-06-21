import { useEffect, useState } from "react";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "./firebase";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaTrash,
  FaEnvelope,
  FaCalendarAlt,
  FaUser,
  FaExclamationTriangle,
} from "react-icons/fa";
import wardImg from "./assets/ward.png";

const cardVariants = {
  hidden: { opacity: 0, scale: 0.9, y: 20 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.4 } },
  exit: { opacity: 0, scale: 0.9, transition: { duration: 0.2 } },
};

export default function App() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMessageId, setSelectedMessageId] = useState(null);

  useEffect(() => {
    const q = query(collection(db, "messages"), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const messagesData = [];
        querySnapshot.forEach((doc) => {
          messagesData.push({ id: doc.id, ...doc.data() });
        });
        setMessages(messagesData);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching messages: ", error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  const openDeleteModal = (id) => {
    setSelectedMessageId(id);
    setIsModalOpen(true);
  };

  const confirmDelete = async () => {
    if (selectedMessageId) {
      try {
        await deleteDoc(doc(db, "messages", selectedMessageId));
      } catch (error) {
        console.error("Error deleting document: ", error);
      } finally {
        setIsModalOpen(false);
        setSelectedMessageId(null);
      }
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const date = timestamp.toDate();
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-[#023e8a] via-[#0077b6] to-[#0096c7] text-white px-5 relative overflow-hidden">
        <div className="text-center z-10">
          <div className="w-20 h-20 border-4 border-[#90e0ef]/30 border-t-white rounded-full animate-spin mx-auto"></div>
          <p className="mt-5 tracking-[3px] text-[#caf0f8] text-sm sm:text-base">
            Loading Guest Messages...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#caf0f8] text-[#023e8a] py-10 px-4 sm:px-8 relative overflow-hidden font-sans">
      <img
        src={wardImg}
        alt=""
        className="absolute -top-10 -left-10 w-32 h-32 sm:w-48 sm:h-48 opacity-10 rotate-45 select-none pointer-events-none"
      />
      <img
        src={wardImg}
        alt=""
        className="absolute bottom-20 -right-10 w-36 h-36 sm:w-56 sm:h-56 opacity-10 -rotate-45 select-none pointer-events-none"
      />

      <div className="max-w-6xl mx-auto relative z-10">
        <header className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-[#90e0ef] pb-6 mb-8 text-center sm:text-left">
          <div>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-wide flex items-center justify-center sm:justify-start gap-3">
              <FaEnvelope className="text-[#0077b6] text-2xl sm:text-3xl" />
              Belal & Reem Wishes
            </h1>
            <p className="text-xs sm:text-sm text-[#0077b6] mt-1 uppercase tracking-[3px]">
              Guestbook Dashboard
            </p>
          </div>

          <div className="bg-white border border-[#90e0ef] px-5 py-2.5 rounded-full shadow-md flex items-center gap-3">
            <span className="text-sm font-medium opacity-80">
              Total Messages:
            </span>
            <span className="bg-[#0077b6] text-white text-lg font-bold px-3 py-0.5 rounded-full">
              {messages.length}
            </span>
          </div>
        </header>

        {messages.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 bg-white rounded-3xl border border-[#90e0ef] shadow-xl p-8 max-w-md mx-auto"
          >
            <img
              src={wardImg}
              alt=""
              className="w-16 h-16 mx-auto opacity-40 mb-4 animate-bounce"
            />
            <h3 className="text-xl font-medium mb-1">No messages yet</h3>
            <p className="text-sm opacity-70">
              Wishes from your guests will appear here as soon as they send
              them.
            </p>
          </motion.div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  variants={cardVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  layout
                  className="bg-white border border-[#90e0ef] rounded-2xl p-6 shadow-md hover:shadow-xl transition-all flex flex-col justify-between relative group overflow-hidden"
                >
                  <img
                    src={wardImg}
                    alt=""
                    className="absolute -bottom-6 -right-6 w-20 h-20 opacity-5 group-hover:opacity-10 group-hover:scale-110 transition-all select-none pointer-events-none"
                  />

                  <div>
                    <div className="flex justify-between items-start gap-2 mb-4">
                      <div className="flex items-center gap-2 max-w-[80%]">
                        <div className="p-2 bg-[#caf0f8] rounded-lg text-[#0077b6] flex-shrink-0">
                          <FaUser size={14} />
                        </div>
                        <h3
                          className="font-semibold text-base sm:text-lg truncate text-[#023e8a]"
                          title={msg.name}
                        >
                          {msg.name || "Anonymous Guest"}
                        </h3>
                      </div>

                      <button
                        onClick={() => openDeleteModal(msg.id)}
                        className="text-gray-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                        title="Delete Message"
                      >
                        <FaTrash size={14} />
                      </button>
                    </div>

                    <p className="text-sm sm:text-base text-gray-700 leading-relaxed bg-[#caf0f8]/20 p-3 rounded-xl min-h-[80px] whitespace-pre-line border border-[#90e0ef]/30">
                      {msg.message}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center text-xs text-gray-400 gap-1.5">
                    <FaCalendarAlt size={12} className="text-[#0077b6]/60" />
                    <span>{formatTime(msg.createdAt)}</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="bg-white border border-[#90e0ef] rounded-3xl p-6 shadow-2xl max-w-sm w-full text-center relative z-10 overflow-hidden"
            >
              <div className="w-12 h-12 bg-red-50 border border-red-200 rounded-full flex items-center justify-center mx-auto mb-4 text-red-500">
                <FaExclamationTriangle size={20} />
              </div>

              <h3 className="text-xl font-bold text-[#023e8a] mb-2">
                Delete Message?
              </h3>
              <p className="text-sm text-gray-500 mb-6 leading-relaxed">
                Are you sure you want to remove this memory? This action cannot
                be undone.
              </p>

              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 font-medium py-2.5 px-4 rounded-xl transition-all text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white font-medium py-2.5 px-4 rounded-xl shadow-md shadow-red-500/20 transition-all text-sm"
                >
                  Yes, Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
