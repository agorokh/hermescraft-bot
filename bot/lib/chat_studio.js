// The co-build controller narrates its own claims and completed placements.
// A brain cannot establish studio progress from conversation history.
const FILLER = /^(?:(?:hmm+|still) )?thinking$/;
const BUILD_PART = /\b(?:tower|spire|platform|legs?|our parts?|my part|the build)\b/;
const PROGRESS = /\b(?:done|finished|completed?|built|placed|halfway|coming along|in progress)\b|\b(?:i'm|we're|i am|we are|currently) (?:now )?(?:working on|building|finishing)\b/;
const PLACED_COUNT = /\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten) (?:[a-z]+ ){0,3}blocks? (?:already|so far|placed|down)\b|\b(?:built|placed) (?:\d+|one|two|three|four|five|six|seven|eight|nine|ten) (?:[a-z]+ ){0,3}blocks?\b/;

export function refuseStudioChat(message, studio) {
  const line = String(message).toLowerCase()
    .replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
  if (FILLER.test(line)) {
    return { result: 'Keep thinking quietly until you have something to say to the player.', refused: true };
  }
  if (!studio || (!PLACED_COUNT.test(line) && !(BUILD_PART.test(line) && PROGRESS.test(line)))) return null;
  return {
    result: 'Studio progress is narrated by the co-build controller after it checks the build. Keep chat on the player and their ideas.',
    refused: true,
  };
}
