import React, { useState } from 'react';
import { StickyNote, Plus, Trash2 } from 'lucide-react';
import supabaseClient from '../lib/supabaseClient.js';

const NotesTab = ({ tripData }) => {
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Load notes from database when component mounts
  React.useEffect(() => {
    const fetchNotes = async () => {
      if (!tripData?.id) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const tripNotes = await supabaseClient.getTripNotes(tripData.id);
        
        // Convert database notes to component format
        const formattedNotes = tripNotes.map(note => ({
          id: note.id,
          text: note.content,
          timestamp: new Date(note.created_at)
        }));
        
        setNotes(formattedNotes);
      } catch (error) {
        console.error('Error fetching notes:', error);
        // Continue with empty notes array on error
        setNotes([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchNotes();
  }, [tripData?.id]);

  // Notes functions
  const handleAddNote = async () => {
    if (!newNote.trim()) return;
    
    try {
      setIsSaving(true);
      
      // Save to database
      const savedNote = await supabaseClient.createTripNote(tripData.id, newNote.trim());
      
      // Add to local state
      const note = {
        id: savedNote.id,
        text: savedNote.content,
        timestamp: new Date(savedNote.created_at)
      };
      
      setNotes(prev => [note, ...prev]);
      setNewNote('');
      setIsAddingNote(false);
    } catch (error) {
      console.error('Error saving note:', error);
      alert('Failed to save note. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (!confirm('Are you sure you want to delete this note?')) return;
    
    try {
      // Delete from database
      await supabaseClient.deleteTripNote(noteId);
      
      // Remove from local state
      setNotes(prev => prev.filter(note => note.id !== noteId));
    } catch (error) {
      console.error('Error deleting note:', error);
      alert('Failed to delete note. Please try again.');
    }
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-dark-800 p-12 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-400">Loading notes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-dark-800 p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <StickyNote className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">Notes</h3>
            {notes.length > 0 && (
              <span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                {notes.length} {notes.length === 1 ? 'note' : 'notes'}
              </span>
            )}
          </div>
          <button
            onClick={() => setIsAddingNote(!isAddingNote)}
            className="flex items-center space-x-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-black hover:bg-primary-dark transition-smooth"
          >
            <Plus className="h-4 w-4" />
            <span>Add Note</span>
          </button>
        </div>

        {/* Add Note Form */}
        {isAddingNote && (
          <div className="rounded-xl bg-dark-700 p-4">
            <textarea
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Write your trip note here..."
              className="w-full rounded-lg border border-dark-600 bg-dark-600 px-3 py-2 text-white placeholder-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-smooth resize-none"
              rows={4}
            />
            <div className="mt-3 flex items-center space-x-2">
              <button
                onClick={handleAddNote}
                disabled={!newNote.trim() || isSaving}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-black hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed transition-smooth"
              >
                {isSaving ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-black"></div>
                    <span>Saving...</span>
                  </div>
                ) : (
                  'Save Note'
                )}
              </button>
              <button
                onClick={() => {
                  setIsAddingNote(false);
                  setNewNote('');
                }}
                className="rounded-lg bg-dark-600 px-4 py-2 text-sm font-medium text-gray-300 hover:bg-dark-500 transition-smooth"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Notes List */}
      {notes.length > 0 ? (
        <div className="space-y-4">
          {notes.map((note) => (
            <div key={note.id} className="group rounded-2xl bg-dark-800 p-6 hover:bg-dark-700 transition-smooth">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-white whitespace-pre-wrap leading-relaxed">{note.text}</p>
                  <p className="mt-3 text-sm text-gray-400">
                    {note.timestamp.toLocaleDateString('en-US', { 
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })} at {note.timestamp.toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </p>
                </div>
                <button
                  onClick={() => handleDeleteNote(note.id)}
                  className="opacity-0 group-hover:opacity-100 rounded-lg p-2 text-gray-400 hover:bg-red-500/20 hover:text-red-400 transition-smooth"
                  title="Delete note"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="rounded-2xl bg-dark-800 p-12 text-center">
          <StickyNote className="h-16 w-16 mx-auto mb-4 text-gray-600" />
          <h3 className="text-xl font-semibold text-gray-300 mb-2">No notes yet</h3>
          <p className="text-gray-500 mb-6">
            Add your first note to keep track of important trip information, ideas, or reminders.
          </p>
          <button
            onClick={() => setIsAddingNote(true)}
            className="inline-flex items-center space-x-2 rounded-xl bg-primary px-6 py-3 text-black font-semibold hover:bg-primary-dark transition-smooth"
          >
            <Plus className="h-5 w-5" />
            <span>Add Your First Note</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default NotesTab;