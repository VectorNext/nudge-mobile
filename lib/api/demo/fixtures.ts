import { nudgeDocument } from '@/lib/api/demo/documents';
import type {
  ImageAsset,
  NudgeMedia,
  NudgeType,
  OrganisationCategory,
  QuestionOption,
  QuestionType,
} from '@/lib/api/types';
import { JOIN_LINK_HOSTS } from '@/lib/join-link';
import type { NudgeDocument } from '@/lib/nudges/types';

/**
 * The sample data of the prototype.
 *
 * Every organisation, channel, and nudge here is made up. None of it is about
 * a person, and none of it came from a server. These shapes are the
 * prototype's own and are not the API's: see `lib/api/types.ts`.
 */

export type FixtureOrganisation = {
  slug: string;
  name: string;
  category: OrganisationCategory;
  description: string | null;
  logo: ImageAsset | null;
  banner: ImageAsset | null;
};

export type FixtureChannel = {
  id: string;
  organisation: string;
  name: string;
  description: string | null;
  icon: string;
  status: 'live' | 'paused';
  /** Channels of other organisations whose nudges this one also carries. */
  relays: string[];
  questions: string[];
};

export type FixtureQuestion = {
  id: string;
  text: string;
  type: QuestionType;
  multiple: boolean;
  options: QuestionOption[];
};

export type FixtureNudge = {
  id: string;
  channel: string;
  title: string;
  preview: string;
  types: NudgeType[];
  /**
   * When the nudge reaches a subscriber. A number means it was sent before
   * they subscribed, so joining never puts it in the inbox. `refresh` nudges
   * arrive one at a time, each time the inbox is refreshed.
   */
  arrives: number | 'refresh';
  content: NudgeDocument;
};

/** An id shaped like the ULIDs the portal gives channels, questions, and nudges. */
const sampleId = (kind: string, number: number): string =>
  `01JNDG${'0'.repeat(16)}${kind}${String(number).padStart(2, '0')}`;

export const CHANNELS = {
  fixtures: sampleId('CH', 1),
  clubNews: sampleId('CH', 2),
  wetWeather: sampleId('CH', 3),
  canteen: sampleId('CH', 4),
  associationNotices: sampleId('CH', 5),
  binCollection: sampleId('CH', 6),
  councilEvents: sampleId('CH', 7),
  parishNews: sampleId('CH', 8),
  termDates: sampleId('CH', 9),
  shortCourses: sampleId('CH', 10),
  workingBees: sampleId('CH', 11),
} as const;

export const QUESTIONS = {
  teams: sampleId('QS', 1),
  matchDayHelp: sampleId('QS', 2),
  binDay: sampleId('QS', 3),
} as const;

export const NUDGES = {
  matchDay: sampleId('NG', 1),
  roundEight: sampleId('NG', 2),
  presentationNight: sampleId('NG', 3),
  groundClosures: sampleId('NG', 4),
  trainingOn: sampleId('NG', 5),
  binDayMoves: sampleId('NG', 6),
  foreshoreMarkets: sampleId('NG', 7),
  massTime: sampleId('NG', 8),
  enrolments: sampleId('NG', 9),
  earlyBird: sampleId('NG', 10),
  workingBee: sampleId('NG', 11),
  refereeCourse: sampleId('NG', 12),
} as const;

export const MEDIA_IDS = {
  matchDay: sampleId('MD', 1),
} as const;

export const ROVERS_SLUG = 'harbour-city-rovers';

/**
 * A join link as an organisation would print it on a poster, under the QR
 * code. The prototype opens it in place of scanning one.
 */
export const SAMPLE_JOIN_LINK = `https://${JOIN_LINK_HOSTS[0]}/${ROVERS_SLUG}/join/${CHANNELS.fixtures}`;

/** A link from an old poster, to a channel that has since been paused. */
export const PAUSED_JOIN_LINK = `https://${JOIN_LINK_HOSTS[0]}/${ROVERS_SLUG}/join/${CHANNELS.canteen}`;

export const organisations: FixtureOrganisation[] = [
  {
    slug: ROVERS_SLUG,
    name: 'Harbour City Rovers FC',
    category: 'sports_and_recreation',
    description:
      'Community football for juniors and seniors at Harbour Park. Fixtures, club news, and wet weather calls.',
    logo: require('@/assets/sample/rovers-logo.png'),
    banner: require('@/assets/sample/rovers-banner.png'),
  },
  {
    slug: 'harbour-district-football',
    name: 'Harbour District Football Association',
    category: 'sports_and_recreation',
    description: 'The association that runs the Harbour District competitions.',
    logo: null,
    banner: null,
  },
  {
    slug: 'tallow-creek-council',
    name: 'Tallow Creek Council',
    category: 'local_council',
    description: 'Bin days, local events, and service changes for Tallow Creek.',
    logo: null,
    banner: require('@/assets/sample/council-banner.png'),
  },
  {
    slug: 'st-brigids-parish',
    name: 'St Brigid’s Parish',
    category: 'faith_and_community',
    description: 'Mass times and parish news.',
    logo: null,
    banner: null,
  },
  {
    slug: 'tallow-creek-college',
    name: 'Tallow Creek Community College',
    category: 'education',
    description: 'Term dates and short courses for adults.',
    logo: null,
    banner: null,
  },
  {
    slug: 'tallow-creek-landcare',
    name: 'Tallow Creek Landcare',
    category: 'community_group',
    description: null,
    logo: null,
    banner: null,
  },
];

export const channels: FixtureChannel[] = [
  {
    id: CHANNELS.fixtures,
    organisation: ROVERS_SLUG,
    name: 'Fixtures',
    description: 'Kick-off times, grounds, and changes to the draw.',
    icon: 'calendar',
    status: 'live',
    relays: [],
    questions: [QUESTIONS.teams],
  },
  {
    id: CHANNELS.clubNews,
    organisation: ROVERS_SLUG,
    name: 'Club news',
    description: 'Events, volunteering, and news from the committee.',
    icon: 'newspaper',
    status: 'live',
    relays: [CHANNELS.associationNotices],
    questions: [],
  },
  {
    id: CHANNELS.wetWeather,
    organisation: ROVERS_SLUG,
    name: 'Wet weather',
    description: 'Whether training and matches are on.',
    icon: 'cloud-rain',
    status: 'live',
    relays: [],
    questions: [QUESTIONS.matchDayHelp],
  },
  {
    id: CHANNELS.canteen,
    organisation: ROVERS_SLUG,
    name: 'Canteen specials',
    description: null,
    icon: 'tag',
    status: 'paused',
    relays: [],
    questions: [],
  },
  {
    id: CHANNELS.associationNotices,
    organisation: 'harbour-district-football',
    name: 'Association notices',
    description: 'Ground closures and competition notices.',
    icon: 'megaphone',
    status: 'live',
    relays: [],
    questions: [],
  },
  {
    id: CHANNELS.binCollection,
    organisation: 'tallow-creek-council',
    name: 'Bin collection',
    description: 'Changes to bin days.',
    icon: 'recycle',
    status: 'live',
    relays: [],
    questions: [QUESTIONS.binDay],
  },
  {
    id: CHANNELS.councilEvents,
    organisation: 'tallow-creek-council',
    name: 'Community events',
    description: 'Markets, festivals, and things to do.',
    icon: 'calendar-clock',
    status: 'live',
    relays: [],
    questions: [],
  },
  {
    id: CHANNELS.parishNews,
    organisation: 'st-brigids-parish',
    name: 'Parish news',
    description: null,
    icon: 'church',
    status: 'live',
    relays: [],
    questions: [],
  },
  {
    id: CHANNELS.termDates,
    organisation: 'tallow-creek-college',
    name: 'Term dates',
    description: 'Enrolment and term dates.',
    icon: 'graduation-cap',
    status: 'live',
    relays: [],
    questions: [],
  },
  {
    id: CHANNELS.shortCourses,
    organisation: 'tallow-creek-college',
    name: 'Short courses',
    description: 'New courses and offers.',
    icon: 'book-open',
    status: 'live',
    relays: [],
    questions: [],
  },
  {
    id: CHANNELS.workingBees,
    organisation: 'tallow-creek-landcare',
    name: 'Working bees',
    description: 'Where and when the next one is.',
    icon: 'trees',
    status: 'live',
    relays: [],
    questions: [],
  },
];

const option = (question: string, number: number, label: string): QuestionOption => ({
  id: `${question}-${number}`,
  label,
  kind: 'choice',
});

const declined = (question: string): QuestionOption => ({
  id: `${question}-prefer-not-to-say`,
  label: 'Prefer not to say',
  kind: 'prefer_not_to_say',
});

export const questions: FixtureQuestion[] = [
  {
    id: QUESTIONS.teams,
    text: 'Which teams do you follow?',
    type: 'checkbox',
    multiple: true,
    options: [
      option(QUESTIONS.teams, 1, 'Seniors'),
      option(QUESTIONS.teams, 2, 'Under 14s'),
      option(QUESTIONS.teams, 3, 'Under 10s'),
      declined(QUESTIONS.teams),
    ],
  },
  {
    id: QUESTIONS.matchDayHelp,
    text: 'Do you help set up on match days?',
    type: 'true_false',
    multiple: false,
    options: [
      option(QUESTIONS.matchDayHelp, 1, 'Yes'),
      option(QUESTIONS.matchDayHelp, 2, 'No'),
      declined(QUESTIONS.matchDayHelp),
    ],
  },
  {
    id: QUESTIONS.binDay,
    text: 'Which day are your bins collected?',
    type: 'dropdown',
    multiple: false,
    options: [
      option(QUESTIONS.binDay, 1, 'Monday'),
      option(QUESTIONS.binDay, 2, 'Tuesday'),
      option(QUESTIONS.binDay, 3, 'Wednesday'),
      option(QUESTIONS.binDay, 4, 'Thursday'),
      option(QUESTIONS.binDay, 5, 'Friday'),
      declined(QUESTIONS.binDay),
    ],
  },
];

export const media: Record<string, NudgeMedia> = {
  [MEDIA_IDS.matchDay]: {
    source: require('@/assets/sample/match-day.png'),
    width: 1200,
    height: 800,
  },
};

const HOUR = 60;
const DAY = 24 * HOUR;

export const nudges: FixtureNudge[] = [
  {
    id: NUDGES.matchDay,
    channel: CHANNELS.fixtures,
    title: 'Match day: Rovers v Eastside United',
    preview: 'Kick-off is 2:30 pm this Saturday at Harbour Park. Gates open at 1:30 pm.',
    types: ['event'],
    arrives: 2 * HOUR,
    content: nudgeDocument((block) => [
      block.image(MEDIA_IDS.matchDay, { aspect: '16:9', radius: 'md' }),
      block.heading(1, 'Rovers v Eastside United'),
      block.text([
        'Kick-off is ',
        { text: '2:30 pm this Saturday', bold: true },
        ' at Harbour Park. Gates open at 1:30 pm.',
      ]),
      block.columns(
        [
          block.column(
            [
              block.text(['Kick-off'], { size: 'sm' }),
              block.heading(3, '2:30 pm', { color: 'primary' }),
            ],
            { background: 'muted', radius: 'md', padding: 'md' }
          ),
          block.column(
            [
              block.text(['Ground'], { size: 'sm' }),
              block.heading(3, 'Harbour Park', { color: 'primary' }),
            ],
            { background: 'muted', radius: 'md', padding: 'md' }
          ),
        ],
        { gap: 'md' }
      ),
      block.group(
        [
          block.heading(4, 'Bring a gold coin', { color: 'none' }),
          block.text(['The under 10s are collecting at the gate for new goal nets.'], {
            size: 'sm',
            color: 'none',
          }),
        ],
        { background: 'primary', color: 'inverse' }
      ),
      block.separator(),
      block.text(
        [
          'The forecast is clear. If that changes, the ',
          { text: 'Wet weather', italic: true },
          ' channel will say so first. ',
          { text: 'See the ground map', href: 'https://example.com/harbour-park' },
          '.',
        ],
        { size: 'sm', color: 'muted' }
      ),
    ]),
  },
  {
    id: NUDGES.roundEight,
    channel: CHANNELS.fixtures,
    title: 'The round 8 draw is out',
    preview: 'Seniors are away to Northside on Sunday. Both junior sides are at home.',
    types: ['news', 'event'],
    arrives: 'refresh',
    content: nudgeDocument((block) => [
      block.heading(2, 'The round 8 draw is out'),
      block.text(['Seniors are away to Northside on Sunday. Both junior sides are at home.']),
      block.group([
        block.heading(5, 'Seniors'),
        block.text(['Sunday, 3:00 pm, Northside Oval'], { size: 'sm' }),
        block.separator({ background: 'default', margin: 'xs' }),
        block.heading(5, 'Under 14s'),
        block.text(['Saturday, 10:15 am, Harbour Park'], { size: 'sm' }),
        block.separator({ background: 'default', margin: 'xs' }),
        block.heading(5, 'Under 10s'),
        block.text(['Saturday, 9:00 am, Harbour Park'], { size: 'sm' }),
      ]),
    ]),
  },
  {
    id: NUDGES.presentationNight,
    channel: CHANNELS.clubNews,
    title: 'Presentation night tickets',
    preview: 'Tickets are on sale at the canteen until Friday week.',
    types: ['event', 'promotion'],
    arrives: DAY,
    content: nudgeDocument((block) => [
      block.group(
        [
          block.heading(2, 'Presentation night', { color: 'none', align: 'center' }),
          block.text(['Saturday 14 September, 6:00 pm at the clubhouse'], {
            color: 'none',
            align: 'center',
          }),
        ],
        { background: 'primary', color: 'inverse', width: 'fullwidth', radius: 'none' }
      ),
      block.text([
        'Tickets are on sale at the canteen until Friday week. ',
        { text: 'Players eat free.', bold: true },
      ]),
      block.text(['Families are welcome. Bring a plate to share.'], { color: 'muted' }),
    ]),
  },
  {
    id: NUDGES.groundClosures,
    channel: CHANNELS.associationNotices,
    title: 'Ground closures this weekend',
    preview: 'Eastside Reserve is closed on Saturday. Matches there move to Harbour Park.',
    types: ['announcement'],
    arrives: 'refresh',
    content: nudgeDocument((block) => [
      block.heading(2, 'Ground closures this weekend'),
      block.text([
        'Eastside Reserve is ',
        { text: 'closed on Saturday', bold: true },
        ' while the pitch is re-turfed. Matches there move to Harbour Park.',
      ]),
      block.text(['Check with your club for the new kick-off times.'], { color: 'muted' }),
    ]),
  },
  {
    id: NUDGES.refereeCourse,
    channel: CHANNELS.associationNotices,
    title: 'Referee course places are open',
    preview: 'A two-evening course for new referees starts next month.',
    types: ['news'],
    arrives: 'refresh',
    content: nudgeDocument((block) => [
      block.heading(2, 'Referee course places are open'),
      block.text(['A two-evening course for new referees starts next month. Ages 14 and up.']),
    ]),
  },
  {
    id: NUDGES.trainingOn,
    channel: CHANNELS.wetWeather,
    title: 'Training is on tonight',
    preview: 'The top pitch has drained. Bring a jacket.',
    types: ['announcement'],
    arrives: 40,
    content: nudgeDocument((block) => [
      block.heading(2, 'Training is on tonight'),
      block.text(['The top pitch has drained. The bottom pitch stays closed. Bring a jacket.']),
    ]),
  },
  {
    id: NUDGES.binDayMoves,
    channel: CHANNELS.binCollection,
    title: 'Bin day moves for the public holiday',
    preview: 'Monday collections move to Tuesday next week.',
    types: ['announcement'],
    arrives: 3 * HOUR,
    content: nudgeDocument((block) => [
      block.heading(2, 'Bin day moves for the public holiday'),
      block.text([
        'Monday collections move to ',
        { text: 'Tuesday', bold: true },
        ' next week. Every other day stays the same.',
      ]),
      block.group([block.text(['Put bins out by 6:00 am.'], { size: 'sm' })]),
    ]),
  },
  {
    id: NUDGES.foreshoreMarkets,
    channel: CHANNELS.councilEvents,
    title: 'Foreshore markets this Sunday',
    preview: 'Sixty stalls, live music, and free parking at the surf club.',
    types: ['event'],
    arrives: 2 * DAY,
    content: nudgeDocument((block) => [
      block.heading(2, 'Foreshore markets this Sunday'),
      block.text(['Sixty stalls, live music, and free parking at the surf club.']),
      block.columns([
        block.column([block.heading(6, 'When'), block.text(['8:00 am to 1:00 pm'], { size: 'sm' })]),
        block.column([block.heading(6, 'Where'), block.text(['Tallow Creek foreshore'], { size: 'sm' })]),
      ]),
    ]),
  },
  {
    id: NUDGES.massTime,
    channel: CHANNELS.parishNews,
    title: 'Sunday Mass moves to 9:00 am',
    preview: 'From this week, Sunday morning Mass starts at 9:00 am.',
    types: ['announcement'],
    arrives: 6 * HOUR,
    content: nudgeDocument((block) => [
      block.heading(2, 'Sunday Mass moves to 9:00 am'),
      block.text(['From this week, Sunday morning Mass starts at 9:00 am. Morning tea follows in the hall.']),
    ]),
  },
  {
    id: NUDGES.enrolments,
    channel: CHANNELS.termDates,
    title: 'Term 1 enrolments are open',
    preview: 'Enrol by 31 January. Classes start on 9 February.',
    types: ['news'],
    arrives: DAY + 4 * HOUR,
    content: nudgeDocument((block) => [
      block.heading(2, 'Term 1 enrolments are open'),
      block.text(['Enrol by 31 January. Classes start on 9 February.']),
    ]),
  },
  {
    id: NUDGES.earlyBird,
    channel: CHANNELS.shortCourses,
    title: 'Ten per cent off short courses',
    preview: 'Show this nudge at the front desk before 31 January.',
    types: ['promotion', 'coupon'],
    arrives: 8 * HOUR,
    content: nudgeDocument((block) => [
      block.group(
        [
          block.heading(1, '10% off', { color: 'none', align: 'center' }),
          block.text(['any short course in term 1'], { color: 'none', align: 'center', size: 'lg' }),
        ],
        { background: 'primary', color: 'inverse', radius: 'lg' }
      ),
      block.text(['Show this nudge at the front desk before 31 January.'], { align: 'center' }),
    ]),
  },
  {
    id: NUDGES.workingBee,
    channel: CHANNELS.workingBees,
    title: 'Working bee at the creek mouth',
    preview: 'Saturday from 8:00 am. Gloves and tools are supplied.',
    types: ['event'],
    arrives: 30 * HOUR,
    content: nudgeDocument((block) => [
      block.heading(2, 'Working bee at the creek mouth'),
      block.text(['Saturday from 8:00 am. Gloves and tools are supplied. Wear closed shoes and a hat.']),
    ]),
  },
];
