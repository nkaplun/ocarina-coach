/**
 * Every tuning number the pitch code uses lives here (CLAUDE.md rule 2).
 * Pitches are sounding pitch, equal temperament.
 */

/** Concert pitch: the A above middle C. */
export const A4_HZ = 440;
/** MIDI number of A4. */
export const A4_NOTE = 69;
/** Equal temperament: 12 semitones per octave. */
export const SEMITONES_PER_OCTAVE = 12;
/** 100 cents = one semitone. */
export const CENTS_PER_SEMITONE = 100;
/** Cents readings are clamped to -MAX_CENTS..+MAX_CENTS (half a semitone). */
export const MAX_CENTS = 50;
/** A pitch is "in tune" when it is within ±IN_TUNE_CENTS of the note. */
export const IN_TUNE_CENTS = 15;
/**
 * Accepted frequencies reach this many cents past each end of the
 * instrument (A4..F6), so a badly flat A4 or sharp F6 still reads as a note.
 * One semitone: 415.30 Hz (G#4) to 1479.98 Hz (F#6).
 */
export const RANGE_MARGIN_CENTS = 100;
/**
 * Quietest sound (RMS amplitude, 0..1) that counts as playing (F3 AC2).
 * 0.01 is about -40 dBFS: above typical room noise, well below a played note.
 */
export const MIN_VOLUME_RMS = 0.01;
/** A note counts as "hit" once held in tune this long without a break (F3 AC4). */
export const HIT_HOLD_MS = 500;
/**
 * A sound ends on a quiet sample more than this long after it was last heard.
 * Up to three dropped 50 ms readings don't split a note into two attempts
 * (S1-8 AC5).
 */
export const SOUND_GAP_MS = 150;
