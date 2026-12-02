import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageSquarePlus, X, Sparkles, Send, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';

const STORAGE_KEY = 'yathra_feedback_prompt_state';
const COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const RATINGS = [
  { value: 1, emoji: '😞', label: 'Poor' },
  { value: 2, emoji: '😐', label: 'Fair' },
  { value: 3, emoji: '🙂', label: 'Good' },
  { value: 4, emoji: '😊', label: 'Great' },
  { value: 5, emoji: '🤩', label: 'Love it' },
];

const TOPICS = ['SLIIT Shuttle', 'Mobile UI', 'Bus Map', 'Bug Report', 'Feature Idea'];

export default function FeedbackPrompt() {
  const location = useLocation();
  const [showToast, setShowToast] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [rating, setRating] = useState(5);
  const [topic, setTopic] = useState('SLIIT Shuttle');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const isHiddenRoute =
    location.pathname.startsWith('/admin') ||
    location.pathname === '/login' ||
    location.pathname === '/register';

  useEffect(() => {
    if (isHiddenRoute) {
      setShowToast(false);
      return;
    }

    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved?.submitted) return;
      if (saved?.dismissedAt && Date.now() - saved.dismissedAt < COOLDOWN_MS) return;
    } catch {
      // Ignore malformed storage
    }

    const timer = setTimeout(() => {
      setShowToast(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, [isHiddenRoute]);

  const handleDismissToast = () => {
    setShowToast(false);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ dismissedAt: Date.now() }));
    } catch {
      // Ignore storage errors
    }
  };

  const handleOpenModal = () => {
    setShowToast(false);
    setSubmitted(false);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.feedback.submit({
        rating,
        topic,
        message: message.trim(),
        page: location.pathname,
      });
    } catch (err) {
      console.warn('Feedback submit fallback:', err.message);
    } finally {
      setSubmitting(false);
      setSubmitted(true);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ submitted: true, submittedAt: Date.now() }));
      } catch {
        // Ignore storage errors
      }
      setTimeout(() => {
        setShowModal(false);
        setMessage('');
      }, 1800);
    }
  };

  if (isHiddenRoute) return null;

  return (
    <>
      {/* Compact Yellow Floating Trigger (visible when toast is closed) */}
      {!showToast && !showModal && (
        <button
          type="button"
          onClick={handleOpenModal}
          className="fixed bottom-20 md:bottom-6 right-4 z-40 px-3.5 py-2 rounded-full bg-gradient-to-r from-yellow-400 via-amber-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/30 hover:scale-105 transition-all flex items-center gap-1.5 cursor-pointer border border-yellow-200/70"
          title="Share your feedback"
        >
          <MessageSquarePlus className="w-3.5 h-3.5" />
          <span>Feedback</span>
        </button>
      )}

      {/* Pattern 3: Yellow/Amber Post-Action Toast Prompt */}
      {showToast && !showModal && (
        <div className="fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto md:w-80 z-40 animate-fade-in">
          <div className="relative overflow-hidden rounded-2xl bg-slate-900/95 border-2 border-amber-400/80 text-white shadow-2xl shadow-amber-500/20 backdrop-blur-xl">
            {/* Top Yellow Accent Strip */}
            <div className="h-1.5 bg-gradient-to-r from-yellow-300 via-amber-400 to-orange-400" />

            <div className="p-3.5 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-xl bg-amber-400/15 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <div>
                    <h4 className="text-xs font-black text-amber-300 tracking-tight">
                      New on Yathra?
                    </h4>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      Share quick feedback to help us improve!
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleDismissToast}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                  aria-label="Dismiss feedback prompt"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleOpenModal}
                  className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-yellow-400 via-amber-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-slate-950 font-black text-xs shadow-md shadow-amber-500/25 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" />
                  <span>Give Feedback</span>
                </button>
                <button
                  type="button"
                  onClick={handleDismissToast}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors cursor-pointer"
                >
                  Later
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Feedback Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl sm:rounded-3xl overflow-hidden bg-slate-900/95 border-2 border-amber-400/70 text-white shadow-2xl shadow-amber-500/20"
          >
            <div className="h-1.5 bg-gradient-to-r from-yellow-300 via-amber-400 to-orange-400" />

            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h3 className="font-black text-base text-amber-300">Share Your Feedback</h3>
                  <p className="text-xs text-slate-400">Tell us what works well or what we should fix</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="p-1.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
                  aria-label="Close feedback modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {submitted ? (
                <div className="py-8 text-center space-y-2">
                  <CheckCircle2 className="w-12 h-12 text-amber-400 mx-auto" />
                  <h4 className="font-black text-base text-white">Thank You!</h4>
                  <p className="text-xs text-slate-400">Your feedback has been sent to the Yathra team.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      Overall Experience
                    </label>
                    <div className="grid grid-cols-5 gap-1.5">
                      {RATINGS.map((r) => (
                        <button
                          key={r.value}
                          type="button"
                          onClick={() => setRating(r.value)}
                          className={`py-2 rounded-xl border text-center transition-all cursor-pointer ${
                            rating === r.value
                              ? 'bg-amber-400/15 border-amber-400 scale-[1.03]'
                              : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                          }`}
                          title={r.label}
                        >
                          <span className="text-lg block">{r.emoji}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      Topic
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {TOPICS.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTopic(t)}
                          className={`px-2.5 py-1 rounded-full font-bold transition-all cursor-pointer ${
                            topic === t
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      Your Message (Optional)
                    </label>
                    <textarea
                      rows="3"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="What did you like or what felt confusing?"
                      className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-yellow-400 via-amber-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/25 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submitting ? 'Sending...' : 'Submit Feedback'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
