export interface CardPosition {
  x: number;
  y: number;
}

export interface CardRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface BoundaryRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface TranslationBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

/**
 * Computes valid translation bounds so a card stays within the given boundary rectangle.
 */
export function calculateTranslationBounds(
  cardRect: CardRect,
  currentOffset: CardPosition,
  boundaryRect: BoundaryRect,
): TranslationBounds {
  const originLeft = cardRect.left - currentOffset.x;
  const originTop = cardRect.top - currentOffset.y;

  const rawMinX = boundaryRect.left - originLeft;
  const rawMaxX = boundaryRect.right - originLeft - cardRect.width;
  const rawMinY = boundaryRect.top - originTop;
  const rawMaxY = boundaryRect.bottom - originTop - cardRect.height;

  // Normalize min/max order when the card is larger than its boundary.
  return {
    minX: Math.min(rawMinX, rawMaxX),
    maxX: Math.max(rawMinX, rawMaxX),
    minY: Math.min(rawMinY, rawMaxY),
    maxY: Math.max(rawMinY, rawMaxY),
  };
}

/**
 * Clamps a translation coordinate into the provided bounds.
 */
export function clampCardPosition(
  position: CardPosition,
  bounds: TranslationBounds,
): CardPosition {
  return {
    x: Math.max(bounds.minX, Math.min(bounds.maxX, position.x)),
    y: Math.max(bounds.minY, Math.min(bounds.maxY, position.y)),
  };
}

/**
 * Reads the card and active boundary (container element or viewport) rectangles from the DOM.
 */
export function measureDragGeometry(
  cardElement: HTMLElement,
  containerSelector?: string,
): { cardRect: CardRect; boundaryRect: BoundaryRect } {
  const rect = cardElement.getBoundingClientRect();
  const container = containerSelector ? document.querySelector(containerSelector) : null;

  const cardRect: CardRect = {
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height,
  };

  if (container) {
    const containerRect = container.getBoundingClientRect();
    return {
      cardRect,
      boundaryRect: {
        left: containerRect.left,
        top: containerRect.top,
        right: containerRect.right,
        bottom: containerRect.bottom,
      },
    };
  }

  return {
    cardRect,
    boundaryRect: {
      left: 0,
      top: 0,
      right: window.innerWidth,
      bottom: window.innerHeight,
    },
  };
}
