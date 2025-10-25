import React, { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash, faPen, faThumbtack } from "@fortawesome/free-solid-svg-icons";
import { Dialog, Transition } from "@headlessui/react";
import { Fragment } from "react";
import api from "./api";

const pastelColors = ["#FDE2FF", "#E0D7FF", "#D0F0FD", "#FFF3E0"];

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState({ title: "", content: "" });
  const [editNote, setEditNote] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const res = await api.get("/notes");
      setNotes(res.data);
    } catch (err) {
      console.error(err);
      // fallback static data
      setNotes([
        { id: 1, title: "Sample Note", content: "This is a sample note." },
        { id: 2, title: "Another Note", content: "Another sample content." },
      ]);
    }
  };

  const addNote = async () => {
    if (!newNote.title || !newNote.content) return;
    try {
      await api.post("/notes", newNote);
      fetchNotes(); // refresh immediately

    } catch {
      setNotes([...notes, { id: Date.now(), ...newNote }]);
    }
    setNewNote({ title: "", content: "" });
  };

  const deleteNote = async (id) => {
    try {
      await api.delete(`/notes/${id}`);
    } catch {
      setNotes(notes.filter((note) => note.id !== id));
    }
  };

  const openEditModal = (note) => {
    setEditNote(note);
    setIsModalOpen(true);
  };

  const saveEdit = async () => {
    try {
      await api.put(`/notes/${editNote.id}`, editNote);
    } catch {
      setNotes(notes.map((n) => (n.id === editNote.id ? editNote : n)));
    }
    setIsModalOpen(false);
    setEditNote(null);
  };

  const getRandomColor = () => pastelColors[Math.floor(Math.random() * pastelColors.length)];

  return (
    <div className="min-h-screen p-6 font-poppins bg-gray-50 flex gap-6">

      {/* Left: Add Note Form */}
      <div className="w-1/3 bg-white p-6 rounded-2xl shadow-lg">
        <h2 className="text-2xl font-semibold mb-4 text-purple-600">Add a New Note</h2>
        <input
          className="border border-purple-300 p-3 w-full mb-3 rounded-lg focus:ring-2 focus:ring-purple-200 focus:outline-none bg-purple-50 placeholder-purple-400 transition"
          placeholder="Title"
          value={newNote.title}
          onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
        />
        <textarea
          className="border border-purple-300 p-3 w-full mb-3 rounded-lg focus:ring-2 focus:ring-purple-200 focus:outline-none bg-purple-50 placeholder-purple-400 transition"
          placeholder="Content"
          value={newNote.content}
          onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
        />
        <button
          onClick={addNote}
          className="bg-purple-400 text-white px-6 py-2 rounded-lg hover:bg-purple-500 transition transform hover:scale-105 font-semibold w-full"
        >
          Add Note
        </button>
      </div>

      {/* Right: Notes Grid */}
      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 gap-4">
        {notes.map((note) => (
          <div
            key={note.id}
            style={{ backgroundColor: getRandomColor() }}
            className="p-4 rounded-2xl shadow-lg hover:-translate-y-1 hover:shadow-2xl transition cursor-pointer"
          >
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-bold text-lg flex items-center gap-1">
                <FontAwesomeIcon icon={faThumbtack} /> {note.title}
              </h3>
              <div className="flex gap-2">
                <button onClick={() => openEditModal(note)} className="hover:text-yellow-600">
                  <FontAwesomeIcon icon={faPen} />
                </button>
                <button onClick={() => deleteNote(note.id)} className="hover:text-red-500">
                  <FontAwesomeIcon icon={faTrash} />
                </button>
              </div>
            </div>
            <p>{note.content}</p>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      <Transition appear show={isModalOpen} as={Fragment}>
        <Dialog as="div" className="relative z-10" onClose={() => setIsModalOpen(false)}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black bg-opacity-25" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="bg-white w-full max-w-md p-6 rounded-2xl shadow-xl transition-colors duration-500">
                  <Dialog.Title className="text-2xl font-bold mb-4">Edit Note</Dialog.Title>
                  <input
                    className="border border-purple-300 p-3 w-full mb-3 rounded-lg focus:ring-2 focus:ring-purple-200 focus:outline-none bg-purple-50 placeholder-purple-400 transition"
                    placeholder="Title"
                    value={editNote?.title || ""}
                    onChange={(e) => setEditNote({ ...editNote, title: e.target.value })}
                  />
                  <textarea
                    className="border border-purple-300 p-3 w-full mb-3 rounded-lg focus:ring-2 focus:ring-purple-200 focus:outline-none bg-purple-50 placeholder-purple-400 transition"
                    placeholder="Content"
                    value={editNote?.content || ""}
                    onChange={(e) => setEditNote({ ...editNote, content: e.target.value })}
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setIsModalOpen(false)}
                      className="px-4 py-2 rounded-lg border hover:bg-gray-200 transition"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={saveEdit}
                      className="bg-purple-400 text-white px-4 py-2 rounded-lg hover:bg-purple-500 transition transform hover:scale-105 font-semibold"
                    >
                      Save
                    </button>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
};

export default Notes;
