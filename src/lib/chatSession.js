const KEY = 'tq-chat';

/* The conversation id and secret are kept in this browser so a visitor can come back to the same chat. */
export const loadSession = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } };
export const saveSession = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage blocked */ } };
export const clearSession = () => { try { localStorage.removeItem(KEY); } catch { /* storage blocked */ } };
