import React, { useEffect, useState, useRef } from "react";
import axios from "axios";

const api = axios.create({
  baseURL: "https://localhost:7217/api",
});

const pastelColors = [
  "bg-pink-100",
  "bg-purple-100",
  "bg-blue-100",
  "bg-green-100",
  "bg-yellow-100",
  "bg-orange-100",
  "bg-rose-100",
];

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState({ title: "", content: "" });
  const [selectedNote, setSelectedNote] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [popupColor, setPopupColor] = useState(pastelColors[0]);
  const [liveColors, setLiveColors] = useState({}); // noteId -> color
  const [addedNoteId, setAddedNoteId] = useState(null); // for animation

  const typingIntervals = useRef({}); // store typing intervals per note

  const fetchNotes = async () => {
    try {
      const response = await api.get("/notes");
      setNotes(response.data);

      const updatedColors = { ...liveColors };
      response.data.forEach((note, index) => {
        if (!updatedColors[note.id]) {
          updatedColors[note.id] = pastelColors[index % pastelColors.length];
        }
      });
      setLiveColors(updatedColors);
    } catch (err) {
      console.error("Failed to fetch notes:", err);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleTyping = (field, value) => {
    setNewNote({ ...newNote, [field]: value });

    if (selectedNote && isEditing) {
      const noteId = selectedNote.id;

      // Clear previous interval
      if (typingIntervals.current[noteId]) clearInterval(typingIntervals.current[noteId]);

      // Start new interval for pulsing
      typingIntervals.current[noteId] = setInterval(() => {
        const randomColor = pastelColors[Math.floor(Math.random() * pastelColors.length)];
        setLiveColors((prev) => ({ ...prev, [noteId]: randomColor }));
      }, 300);

      // Stop pulsing after 1.5s of inactivity
      clearTimeout(typingIntervals.current[`timeout-${noteId}`]);
      typingIntervals.current[`timeout-${noteId}`] = setTimeout(() => {
        clearInterval(typingIntervals.current[noteId]);
        typingIntervals.current[noteId] = null;
      }, 1500);
    }
  };

  const addNote = async () => {
    if (!newNote.title.trim() || !newNote.content.trim()) return;
    try {
      const response = await api.post("/notes", newNote);
      const newId = response.data.id;

      const randomColor = pastelColors[Math.floor(Math.random() * pastelColors.length)];
      setLiveColors((prev) => ({ ...prev, [newId]: randomColor }));
      setAddedNoteId(newId); // trigger animation

      setNewNote({ title: "", content: "" });
      fetchNotes();
    } catch (err) {
      console.error("Failed to add note:", err);
    }
  };

  const deleteNote = async (id) => {
    try {
      await api.delete(`/notes/${id}`);
      fetchNotes();
      if (selectedNote?.id === id) setShowModal(false);
    } catch (err) {
      console.error("Failed to delete note:", err);
    }
  };

  const startEdit = (note) => {
    setSelectedNote(note);
    setNewNote({ title: note.title, content: note.content });
    setIsEditing(true);
    setShowModal(true);
    setPopupColor(pastelColors[Math.floor(Math.random() * pastelColors.length)]);
  };

  const saveEdit = async () => {
    if (!selectedNote) return;
    try {
      const payload = { id: selectedNote.id, title: newNote.title, content: newNote.content };
      await api.put(`/notes/${selectedNote.id}`, payload);
      setIsEditing(false);
      setSelectedNote(null);
      setNewNote({ title: "", content: "" });
      setShowModal(false);
      fetchNotes();
    } catch (err) {
      console.error("Update failed:", err);
    }
  };

  const viewNote = (note) => {
    setSelectedNote(note);
    setIsEditing(false);
    setShowModal(true);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gradient-to-r from-pink-50 via-purple-50 to-blue-50 font-[Poppins] p-6">
      {/* LEFT: Form */}
      <div className="md:w-1/3 w-full mb-8 md:mb-0 md:pr-6 p-6 rounded-2xl bg-pink-50 shadow-inner">
        <h1 className="text-3xl font-semibold mb-4 text-pink-400">
          {isEditing ? "Edit Note" : "Add a Note"}
        </h1>

        <input
          className="w-full p-3 mb-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-300 bg-pink-100"
          placeholder="Title"
          value={newNote.title}
          onChange={(e) => handleTyping("title", e.target.value)}
        />

        <textarea
          className="w-full p-3 mb-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-300 bg-purple-100"
          rows="4"
          placeholder="Write your note..."
          value={newNote.content}
          onChange={(e) => handleTyping("content", e.target.value)}
        ></textarea>

        {isEditing ? (
          <button
            className="bg-purple-200 text-white px-6 py-2 rounded-xl hover:scale-105 transition-all duration-300 shadow-md"
            onClick={saveEdit}
          >
            Save Changes
          </button>
        ) : (
          <button
            className="bg-purple-200 text-white px-6 py-2 rounded-xl hover:scale-105 transition-all duration-300 shadow-md"
            onClick={addNote}
          >
            Add Note
          </button>
        )}
      </div>

      {/* RIGHT: Notes List */}
      <div className="md:w-2/3 w-full grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {notes.map((note, index) => (
          <div
            key={note.id}
            onClick={() => viewNote(note)}
            className={`relative p-4 rounded-xl shadow-sm cursor-pointer transition-transform duration-500 transform hover:scale-105 hover:shadow-md ${liveColors[note.id]}`}
            style={{
              transition: "background-color 0.6s ease, transform 0.5s ease, opacity 0.5s ease",
              opacity: addedNoteId === note.id ? 0 : 1,
              animation: addedNoteId === note.id ? "fadeScaleIn 0.5s forwards" : "none",
            }}
          >
            <h2 className="font-semibold text-lg mb-2 text-gray-800">{note.title}</h2>
            <p className="text-gray-700 line-clamp-3 overflow-hidden text-ellipsis">{note.content}</p>

            <div className="absolute top-2 right-2 flex gap-2 text-lg">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  startEdit(note);
                }}
                className="text-gray-500 hover:text-blue-500 transition"
              >
                ✏️
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteNote(note.id);
                }}
                className="text-gray-500 hover:text-red-500 transition"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL */}
      {showModal && selectedNote && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-20 backdrop-blur-sm z-50">
          <div
            className={`bg-white p-6 rounded-2xl w-11/12 md:w-1/2 shadow-xl relative transition-transform duration-300`}
            style={{ backgroundColor: popupColor }}
          >
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-2 right-2 text-gray-500 hover:text-red-500 text-xl font-bold"
            >
              ✖
            </button>

            {isEditing ? (
              <>
                <input
                  className="w-full p-2 mb-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-300"
                  value={newNote.title}
                  onChange={(e) => handleTyping("title", e.target.value)}
                />
                <textarea
                  className="w-full p-2 mb-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-300"
                  rows="4"
                  value={newNote.content}
                  onChange={(e) => handleTyping("content", e.target.value)}
                ></textarea>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={saveEdit}
                    className="bg-purple-200 text-white px-4 py-1 rounded-lg hover:scale-105 transition"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setShowModal(false)}
                    className="bg-gray-300 px-4 py-1 rounded-lg hover:scale-105 transition"
                  >
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-2xl font-bold text-purple-600 mb-3">{selectedNote.title}</h2>
                <p className="text-gray-700 whitespace-pre-wrap">{selectedNote.content}</p>
              </>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeScaleIn {
          0% { opacity: 0; transform: scale(0.9); }
          100% { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
