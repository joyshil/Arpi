/**
 * Centralized configuration for Arpita's Birthday Surprise Website.
 *
 * Uses all 9 real photographs provided by the user in /public/assets/aistudio/.
 * Edit any text, caption, date label, letter paragraph, or media path here.
 *
 * Note: Date fields on timeline items are intentionally blank so no dates
 * are fabricated. Add real dates whenever you wish — labels only display
 * when a date string is provided.
 */

export type GalleryPresentation = 'arch' | 'polaroid' | 'editorial' | 'wide';

export interface PhotoItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  note?: string;
  presentation: GalleryPresentation;
  rotation?: number;
  aspectClass?: string;
  objectPositionClass?: string;
}

export interface TimelineItem {
  id: string;
  type: 'photo' | 'video';
  src: string;
  poster?: string;
  alt: string;
  title: string;
  caption: string;
  /** Leave empty to hide date label — add a real date only when known. */
  date?: string;
  objectPositionClass?: string;
}

export interface BirthdayConfig {
  recipient: {
    name: string;
    nameBengali: string;
    instagramReference: string;
  };
  intro: {
    greeting: string;
    subheading: string;
    ctaLabel: string;
    envelopeSealInitial: string;
  };
  reveal: {
    kicker: string;
    headingTop: string;
    name: string;
    message: string;
    backgroundPhotoId: string;
    scrollPrompt: string;
  };
  gallery: {
    chapterLabel: string;
    heading: string;
    subheading: string;
    photos: PhotoItem[];
  };
  timeline: {
    chapterLabel: string;
    heading: string;
    subheading: string;
    items: TimelineItem[];
  };
  cake: {
    chapterLabel: string;
    heading: string;
    instruction: string;
    wishButtonLabel: string;
    relightButtonLabel: string;
    wishMessage: string;
    wishSubMessage: string;
    candleCount: number;
  };
  letter: {
    chapterLabel: string;
    heading: string;
    openSealLabel: string;
    salutation: string;
    paragraphs: string[];
    closing: string;
    signature: string;
  };
  final: {
    chapterLabel: string;
    heading: string;
    supportingText: string;
    replayLabel: string;
    collagePhotoIds: string[];
  };
  music: {
    src: string;
    volume: number;
    trackTitle: string;
  };
}

const publicAsset = (path: string): string =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

export const birthdayContent: BirthdayConfig = {
  recipient: {
    name: 'Arpita',
    nameBengali: 'অর্পিতা',
    instagramReference: 'https://www.instagram.com/arpi.ta_cb/',
  },
  intro: {
    greeting: 'Hey Arpita...',
    subheading: 'Someone has prepared a little surprise for you.',
    ctaLabel: 'Open Your Surprise',
    envelopeSealInitial: 'A',
  },
  reveal: {
    kicker: 'A celebration of you',
    headingTop: 'Happy Birthday',
    name: 'Arpita',
    message: 'Today is all about celebrating you.',
    backgroundPhotoId: 'arpita-01',
    scrollPrompt: 'Scroll gently to begin',
  },
  gallery: {
    chapterLabel: 'Chapter One',
    heading: 'A Little Gallery of You',
    subheading: 'Every frame gathered together to celebrate your warmth and smile.',
    photos: [
      {
        id: 'arpita-01',
        src: publicAsset('/assets/aistudio/image_86e8c2e3.png'),
        alt: 'Arpita smiling softly in a bright pink and gold saree surrounded by greenery',
        caption: 'Your beautiful moments.',
        note: 'Effortless grace',
        presentation: 'arch',
        aspectClass: 'aspect-[3/4]',
        objectPositionClass: 'object-[46%_34%]',
      },
      {
        id: 'arpita-02',
        src: publicAsset('/assets/aistudio/image_7d293efb.png'),
        alt: 'Arpita smiling brightly with misty green hills behind her',
        caption: 'A collection of smiles.',
        note: 'Bright horizons',
        presentation: 'polaroid',
        rotation: -3,
        aspectClass: 'aspect-[3/4]',
        objectPositionClass: 'object-[70%_54%]',
      },
      {
        id: 'arpita-03',
        src: publicAsset('/assets/aistudio/image_2a3c5a9e.png'),
        alt: 'Portrait of Arpita in an embroidered black kurta with calm poise',
        caption: 'Calm poise and quiet charm.',
        note: 'Timeless elegance',
        presentation: 'editorial',
        aspectClass: 'aspect-[3/4]',
        objectPositionClass: 'object-[52%_36%]',
      },
      {
        id: 'arpita-04',
        src: publicAsset('/assets/aistudio/image_0612288a.png'),
        alt: 'Arpita wearing a traditional white and red-bordered saree with a soft smile',
        caption: 'Grace woven into every frame.',
        note: 'Pure warmth',
        presentation: 'editorial',
        aspectClass: 'aspect-[3/4]',
        objectPositionClass: 'object-[48%_28%]',
      },
      {
        id: 'arpita-05',
        src: publicAsset('/assets/aistudio/image_590b7977.png'),
        alt: 'Arpita smiling warmly in a radiant red saree and gold earrings',
        caption: 'Radiant in every light.',
        note: 'Glowing smile',
        presentation: 'arch',
        aspectClass: 'aspect-[3/4]',
        objectPositionClass: 'object-[50%_26%]',
      },
      {
        id: 'arpita-06',
        src: publicAsset('/assets/aistudio/image_af8dd410.png'),
        alt: 'Arpita smiling beneath glowing evening fairy lights in a pink patterned saree',
        caption: 'Little moments, beautiful memories.',
        note: 'Evening lights',
        presentation: 'polaroid',
        rotation: 2.5,
        aspectClass: 'aspect-[3/4]',
        objectPositionClass: 'object-[50%_34%]',
      },
      {
        id: 'arpita-07',
        src: publicAsset('/assets/aistudio/image_c9dc542b.png'),
        alt: 'Arpita in teal attire smiling in front of festive decorations',
        caption: 'Festive colors and joyful spirit.',
        note: 'Festive radiance',
        presentation: 'wide',
        aspectClass: 'aspect-[4/3]',
        objectPositionClass: 'object-[40%_60%]',
      },
      {
        id: 'arpita-08',
        src: publicAsset('/assets/aistudio/image_44616d4e.png'),
        alt: 'Arpita smiling softly in a red and turquoise silk saree in warm sunlight',
        caption: 'Sunlight suits you effortlessly.',
        note: 'Golden hours',
        presentation: 'polaroid',
        rotation: -2.2,
        aspectClass: 'aspect-[3/4]',
        objectPositionClass: 'object-[48%_24%]',
      },
      {
        id: 'arpita-09',
        src: publicAsset('/assets/aistudio/image_2fdc5e9a.png'),
        alt: 'Arpita quietly reading a book under soft warm lighting',
        caption: 'Quiet pages and peaceful moments.',
        note: 'Gentle soul',
        presentation: 'editorial',
        aspectClass: 'aspect-[3/4]',
        objectPositionClass: 'object-[38%_52%]',
      },
    ],
  },
  timeline: {
    chapterLabel: 'Chapter Two',
    heading: 'Little Moments, Big Memories',
    subheading: 'Frames and animated keepsake clips gathered together for you.',
    items: [
      {
        id: 'memory-01',
        type: 'photo',
        src: publicAsset('/assets/aistudio/image_86e8c2e3.png'),
        alt: 'Arpita in a pink and gold saree smiling gently',
        title: 'A Favorite Frame',
        caption: 'A quiet photograph worth pausing on for just a little longer.',
        date: '',
        objectPositionClass: 'object-[46%_34%]',
      },
      {
        id: 'memory-02',
        type: 'video',
        src: publicAsset('/assets/videos/memory-01.mp4'),
        poster: publicAsset('/assets/aistudio/image_af8dd410.png'),
        alt: 'Arpita glowing beneath evening lights in gentle motion',
        title: 'Moments in Motion',
        caption: 'Tap play to enjoy the shimmering evening lights in motion.',
        date: '',
        objectPositionClass: 'object-[50%_34%]',
      },
      {
        id: 'memory-03',
        type: 'photo',
        src: publicAsset('/assets/aistudio/image_2fdc5e9a.png'),
        alt: 'Arpita peacefully reading a book under warm lights',
        title: 'Stillness & Light',
        caption: 'Some moments deserve to be kept and revisited whenever you smile.',
        date: '',
        objectPositionClass: 'object-[38%_52%]',
      },
      {
        id: 'memory-04',
        type: 'video',
        src: publicAsset('/assets/videos/memory-02.mp4'),
        poster: publicAsset('/assets/aistudio/image_44616d4e.png'),
        alt: 'Arpita in warm golden sunlight drifting softly in motion',
        title: 'Another Little Clip',
        caption: 'Press play anytime—or replace with your own video later.',
        date: '',
        objectPositionClass: 'object-[48%_24%]',
      },
    ],
  },
  cake: {
    chapterLabel: 'Chapter Four',
    heading: 'Make a Wish, Arpita!',
    instruction: 'Take a moment and make a beautiful wish.',
    wishButtonLabel: 'Make a Wish',
    relightButtonLabel: 'Relight Candles',
    wishMessage: 'May your wishes find their way to you.',
    wishSubMessage: 'Wishing you warmth, joy, and bright beginnings in the year ahead.',
    candleCount: 5,
  },
  letter: {
    chapterLabel: 'Chapter Five',
    heading: 'A Little Note For You',
    openSealLabel: 'Unfold the Letter',
    salutation: 'Dear Arpita,',
    paragraphs: [
      'On your special day, I hope you find countless reasons to smile.',
      'May this new chapter bring you happiness, beautiful opportunities, exciting adventures, and wonderful memories.',
      'Keep shining, keep smiling, and never stop being your wonderful self.',
      'Wishing you a beautiful birthday and an amazing year ahead!',
    ],
    closing: 'Happy Birthday, Arpita!',
    signature: 'With warmest wishes',
  },
  final: {
    chapterLabel: 'Until Next Year',
    heading: 'Once Again, Happy Birthday Arpita!',
    supportingText: 'Keep smiling. Keep shining. Have the most wonderful year ahead.',
    replayLabel: 'Experience Again',
    collagePhotoIds: ['arpita-01', 'arpita-05', 'arpita-06', 'arpita-08'],
  },
  music: {
    src: publicAsset('/assets/music/background-music.mp3'),
    volume: 0.28,
    trackTitle: 'Birthday Melody',
  },
};
