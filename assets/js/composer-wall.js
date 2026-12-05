const BADGE_WALL_ROW_HEIGHT = 72;
const BADGE_WALL_BADGE_WIDTH = 140;
const MIN_BADGES_PER_TRACK = 8;

export function getComposerBadgeWallLayout(width, height, badgeCount) {
  return {
    rows: Math.max(1, Math.ceil(height / BADGE_WALL_ROW_HEIGHT) + 1),
    badgesPerTrack: Math.min(
      badgeCount,
      Math.max(MIN_BADGES_PER_TRACK, Math.ceil(width / BADGE_WALL_BADGE_WIDTH))
    )
  };
}
