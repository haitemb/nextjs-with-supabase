/**
 * Centralized Engine Configuration for the Visual Play Theatre Engine
 */

export const THEATRE_CONFIG = {
  // Dialogue Typing Settings
  dialogue: {
    typingSpeedMs: 20, // Milliseconds per character
    skipDelayMs: 2500, // Base autoplay wait time
    minDelayMs: 2500,  // Minimum autoplay duration
    maxDelayMs: 8000,  // Maximum autoplay duration
    charDelayMultiplierMs: 40, // Added duration per character
  },

  // Deterministic Blinking Cycle (calculated using timestamp modulo logic to avoid Math.random)
  blinking: {
    cycleDurationMs: 3150, // Total cycle length (3000ms open, 150ms closed)
    blinkDurationMs: 150,  // Closed eye duration
  },

  // Framer Motion Animation Spring Presets
  animations: {
    characterEntrance: {
      type: "spring" as const,
      stiffness: 70,
      damping: 16,
      mass: 1,
    },
    characterExit: {
      type: "tween" as const,
      ease: "easeIn",
      duration: 0.4,
    },
    characterBreathing: {
      y: {
        duration: 6,
        repeat: Infinity,
        ease: "easeInOut" as const,
      }
    },
    backgroundTransition: {
      duration: 1.2,
      ease: "circOut" as const,
    }
  },

  // Layout Layering & Z-Index Definitions
  layering: {
    activeSpeakerZIndex: 30,
    inactiveSpeakerZIndex: 10,
    backgroundZIndex: 0,
    vignetteZIndex: 40,
    lightingZIndex: 50,
    dialogueBoxZIndex: 100,
    controlsZIndex: 110,
    progressZIndex: 120,
  },

  // Position Alignment Mappings
  positions: {
    left: "25%",
    center: "50%",
    right: "75%",
  },

  // Character Asset Emotion Mapping Details
  assets: {
    characterBaseUrl: "/assets/characters/",
    backgroundBaseUrl: "/assets/backgrounds/",
    
    // Emotion mapping for character sets (mapped dynamically to subfolders)
    emotions: {
      neutral: "neutral.png",
      happy: "happy.png",
      sad: "sad.png",
      talking: "talking.png",
      sad_talking: "sad_talking.png",
      closedeyes: "closedeyes.png",
      surprised: "surprised.png",
    } as Record<string, string>,

    // Standard fallback mappings
    fallbackBackground: "bedroom.png",
    fallbackCharacterSprite: "neutral.png",
  }
};
