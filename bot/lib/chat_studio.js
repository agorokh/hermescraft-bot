import { CURRENT_CAST } from './chat.js';

// The co-build controller narrates its own claims and completed placements.
// A brain cannot establish studio progress from conversation history.
const FILLER = /^(?:(?:hmm+|still) )?thinking$/;
const BUILD_PART = /\b(?:tower|spire|platform|legs?|our parts?|my part|the build)\b/;
const PROGRESS = /\b(?:done|finished|completed?|built|placed|halfway|coming along|in progress)\b|\b(?:i'm|we're|i am|we are|currently) (?:now )?(?:working on|building|finishing)\b/;
const PLACED_COUNT = /\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten) (?:[a-z]+ ){0,3}blocks? (?:already|so far|placed|down)\b|\b(?:built|placed) (?:\d+|one|two|three|four|five|six|seven|eight|nine|ten) (?:[a-z]+ ){0,3}blocks?\b/;
const ASSIGNING = /\b(?:i'll|we'll|i will|we will) \b(?:take|build|do|handle|work on) |\b(?:i'm|we're|i am|we are) \b(?:taking|doing|handling) /;
const DIRECTING = /\b(?:take|build|do|handle|work on) /;
const SECTION_TARGET = /(?:the |a |my |our |your )?(?:(?:north ?(?:east|west)|south ?(?:east|west)|ne|nw|se|sw) )?(?:legs?|(?:eiffel )?tower|spire|platform|parts?)\b/;
const SECTION_ASSIGNMENT = new RegExp(
  `(?:${ASSIGNING.source}|(?:^|\\b(?:${CURRENT_CAST.join('|')}) )${DIRECTING.source})${SECTION_TARGET.source}`,
);
const SEEN_PLACEMENT = /\bi see (?:[a-z]+ ){1,8}already placed\b/;
const PLACEMENT_PROBLEM = /\b(?:(?:failed|tried|struggling) to place|couldn't place|tried placing) (?:[a-z]+ ){0,3}blocks?\b|\bblocks? (?:keep |keeps |are |is )?failing to place\b/;

export function refuseStudioChat(message, studio) {
  const line = String(message).toLowerCase()
    .replace(/’/g, "'").replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
  if (FILLER.test(line)) {
    return { result: 'Keep thinking quietly until you have something to say to the player.', refused: true };
  }
  if (!studio) return null;
  const buildNarration = SECTION_ASSIGNMENT.test(line) || (BUILD_PART.test(line) && PROGRESS.test(line));
  const placementReport = PLACED_COUNT.test(line) || SEEN_PLACEMENT.test(line) || PLACEMENT_PROBLEM.test(line);
  if (!buildNarration && !placementReport) return null;
  return {
    result: 'The Studio co-build controller announces leg assignments and verified progress. Keep chat on the player and their ideas.',
    refused: true,
  };
}
