export type PositionStyle = {
  left?: string;
  right?: string;
  transform: string;
  zIndex: number;
};

export function getCharacterPosition(
  index: number,
  totalCharacters: number,
  isSpeaking: boolean
): PositionStyle {
  // Base scale based on speaking status
  const scale = isSpeaking ? "scale(1.05)" : "scale(0.95)";
  const zIndex = isSpeaking ? 20 : 10;
  
  if (totalCharacters === 1) {
    return {
      left: "50%",
      transform: `translateX(-50%) ${scale}`,
      zIndex
    };
  }
  
  if (totalCharacters === 2) {
    if (index === 0) {
      return {
        left: "25%",
        transform: `translateX(-50%) ${scale}`,
        zIndex
      };
    }
    return {
      right: "25%",
      transform: `translateX(50%) ${scale}`, // For right positioning, translate positive
      zIndex
    };
  }

  if (totalCharacters === 3) {
    if (index === 0) {
      return {
        left: "15%",
        transform: `translateX(-50%) ${scale}`,
        zIndex
      };
    }
    if (index === 1) {
      return {
        left: "50%",
        transform: `translateX(-50%) ${scale}`,
        zIndex: isSpeaking ? 30 : 15 // Center is usually slightly behind or front depending on speaking
      };
    }
    return {
      right: "15%",
      transform: `translateX(50%) ${scale}`,
      zIndex
    };
  }

  // 4+ characters: distribute evenly
  const percentage = (index / (totalCharacters - 1)) * 80 + 10; // Spread between 10% and 90%
  return {
    left: `${percentage}%`,
    transform: `translateX(-50%) ${scale}`,
    zIndex
  };
}
