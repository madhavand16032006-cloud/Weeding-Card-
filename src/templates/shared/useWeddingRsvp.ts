import { useState, type FormEvent } from 'react';
import { api } from '../../services/api.ts';
import type { AttendanceStatus } from '../../types/index.ts';

interface UseWeddingRsvpArgs {
  invitationSlug?: string;
  mode: 'live' | 'preview' | 'editor';
  defaultEventIds?: string[];
  onRsvpSubmitted?: (guestName: string) => void;
}

export function useWeddingRsvp({
  invitationSlug,
  mode,
  defaultEventIds = [],
  onRsvpSubmitted,
}: UseWeddingRsvpArgs) {
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState<AttendanceStatus>('attending');
  const [guestCount, setGuestCount] = useState(2);
  const [dietary, setDietary] = useState('');
  const [message, setMessage] = useState('');
  const [selectedEvents, setSelectedEvents] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(defaultEventIds.map((id) => [id, true]))
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const toggleEvent = (id: string) => {
    setSelectedEvents((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!guestName.trim()) {
      setError('Please enter your name.');
      return;
    }
    const cleanName = guestName.trim();
    if (mode !== 'live' || !invitationSlug) {
      setSubmitted(true);
      onRsvpSubmitted?.(cleanName);
      return;
    }
    setSubmitting(true);
    try {
      await api.submitRsvp(invitationSlug, {
        guestName: cleanName,
        phone: phone.trim() || undefined,
        attendanceStatus: status,
        guestCount: status === 'attending' ? guestCount : 0,
        eventResponses: selectedEvents,
        dietaryPreferences: dietary.trim() || undefined,
        message: message.trim() || undefined,
      });
      setSubmitted(true);
      onRsvpSubmitted?.(cleanName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save RSVP.');
    } finally {
      setSubmitting(false);
    }
  };

  return {
    guestName,
    setGuestName,
    phone,
    setPhone,
    status,
    setStatus,
    guestCount,
    setGuestCount,
    dietary,
    setDietary,
    message,
    setMessage,
    selectedEvents,
    toggleEvent,
    submitting,
    submitted,
    setSubmitted,
    error,
    submit,
  };
}
