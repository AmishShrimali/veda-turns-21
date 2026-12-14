import cakeHeroImg from '../assets/cake-hero.webp';
import singingBuddyImg from '../assets/singing-buddy.webp';
import gedasaurusAvatarImg from '../assets/gedasaurus-avatar.webp';
import stationJodaImg from '../assets/station-joda.webp';
import stationVizagParisImg from '../assets/station-vizag-paris.webp';
import posterGedasaurusImg from '../assets/poster-gedasaurus.webp';
import posterVisaParisImg from '../assets/poster-visa-paris.webp';
import vedaStickerImg from '../assets/veda-sticker.webp';
import vedaFrizzyImg from '../assets/veda-frizzy.webp';
import vedaDiwaliImg from '../assets/veda-diwali.webp';
import vedaAmphiImg from '../assets/veda-amphi.webp';
import vedaOnamImg from '../assets/veda-onam.webp';

/**
 * Complete content & media configuration for Gedala Veda Varshini's 21st Birthday Express.
 */
export const vedaContent = {
  recipient: {
    fullName: 'Gedala Veda Varshini',
    shortName: 'Veda',
    age: 21,
    birthdayLabel: 'DEC 15 · EDITION 21',
    aliases: ['Vedamma', 'Gedasauras', 'The Millennial', 'Odia'],
    envelopeTo: 'Gedala Veda Varshini',
    envelopeSubtitle: 'Vedamma · Gedasauras',
    envelopeFrom: 'AIRMAIL · NO VISA REQUIRED'
  },

  cakeMedia: {
    flowVideoUrl: null,
    flowAudioUrl: null,
    buddyImage: singingBuddyImg,
    cakeImage: cakeHeroImg,
    lyrics: [
      '♪ Happy Birthday, dear Veda~ ♪',
      '♪ Twenty-one & still our Vedamma~ ♪',
      '♪ All aboard the Gedasauras Express! ♪',
      '♪ Joda to Vizag-Paris, non-stop! ♪'
    ]
  },

  mapConfig: {
    avatarImage: gedasaurusAvatarImg,
    routeTitle: 'GEDASAURAS EXPRESS',
    routeSubtitle: 'EDITION 21 · JODA ➔ VISAKHAPATNAM-PARIS'
  },

  stations: [
    {
      id: 'joda',
      number: '01',
      title: 'Joda Station',
      signText: 'JODA JN.',
      badge: 'ODISHA · TIER-3 ROYALTY',
      teaser: 'Platform No. 21 — chai, trains & nonstop chaos',
      stampLabel: 'JODA CERTIFIED',
      stampColor: 'olive',
      image: stationJodaImg,
      trackProgress: 0.25,
      modalIntro:
        'Next stop: Joda Junction! Check out the official Joda sticker, flip the Polaroid, and scratch the gold foil souvenir.',
      stickerCard: {
        image: vedaStickerImg,
        badge: 'JODA EDITION STICKER',
        caption: 'Har jagah Gand masti'
      },
      polaroids: [
        {
          id: 'joda-1',
          image: stationJodaImg,
          caption: 'Morning kulhad chai at Joda Jn.',
          tilt: '-2deg',
          tapeColor: 'marigold',
          backTag: 'ODIA EXPRESS · STOP 01',
          backTitle: 'Small-Town Royalty',
          backBody:
            'Living in Joda earned you permanent "Odia" teasing rights — yet somehow you run the whole friend group like a seasoned stationmaster.'
        }
      ],
      scratchCard: {
        prompt: 'Scratch off the gold foil to reveal your Joda zine poster',
        revealImage: posterGedasaurusImg,
        revealBadge: 'COLLECTOR ZINE #01 · GEDASAURAS',
        revealNote: 'Aged like fine masala chai: wise, chaotic, and unstoppable at 21.'
      }
    },
    {
      id: 'vizag-paris',
      number: '02',
      title: 'Visakhapatnam ✈ Paris',
      signText: 'VIZAG → PARIS',
      badge: 'VISA TERMINAL · PROFESSOR PROPHECY',
      teaser: 'RK Beach meets the Eiffel Tower',
      stampLabel: 'VISA APPROVED',
      stampColor: 'vermilion',
      image: stationVizagParisImg,
      trackProgress: 0.54,
      visaGate: {
        embassyTitle: 'IMMIGRATION CONTROL · VIZAG-PARIS',
        headline: 'Visa Lagega',
        subtitle:
          'Per official college professor forecast, your hometown is now Paris. Submit your passport application to enter!',
        buttonPrefix: 'Apply for Visa: ',
        strikethroughCity: 'Visakhapatnam',
        buttonSuffix: ' Paris',
        stampTop: 'OFFICIAL CLEARANCE',
        stampMain: 'VISA APPROVED',
        stampBottom: 'VALID FOR VEDAMMA · 21'
      },
      modalIntro:
        'Diplomatic clearance granted! Welcome to Visakhapatnam-Paris — zero customs fees for your day-ones.',
      stickerCard: {
        image: vedaFrizzyImg,
        badge: 'PARIS FASHION WEEK',
        caption: 'Paris ke Fashionistas'
      },
      polaroids: [
        {
          id: 'vizag-1',
          image: stationVizagParisImg,
          caption: 'Bay of Bengal × Champs-Élysées',
          tilt: '-1.8deg',
          tapeColor: 'vermilion',
          backTag: 'EMBASSY FILE · 02',
          backTitle: 'The Professor’s Prophecy',
          backBody:
            'One single lecture turned Visakhapatnam into Paris forever. Next time we visit, we are pulling up with full passport paperwork.'
        }
      ],
      scratchCard: {
        prompt: 'Scratch the metallic ticket foil to unlock the Vizag-Paris print',
        revealImage: posterVisaParisImg,
        revealBadge: 'COLLECTOR ZINE #02 · VIZAG-PARIS',
        revealNote: 'Coastline breeze, Parisian flair, and zero customs fees for your day-ones.'
      }
    },
    {
      id: 'vedamma-vault',
      number: '03',
      title: 'Vedamma & Gedasauras Vault',
      signText: 'VEDAMMA HALL',
      badge: 'CAMPUS LEGENDS · EDITION 21',
      teaser: 'Tap inside for campus roasts & birthday wishes',
      stampLabel: 'HALL OF FAME',
      stampColor: 'marigold',
      image: posterGedasaurusImg,
      trackProgress: 0.8,
      modalIntro:
        'Welcome inside the Vedamma & Gedasauras Vault! Tap both Polaroids below to flip them over and read what the squad left for you.',
      polaroids: [
        {
          id: 'vault-amphi',
          image: vedaAmphiImg,
          caption: 'Nautanki No. 1',
          tilt: '-2deg',
          tapeColor: 'vermilion',
          backTag: 'CAMPUS ARCHIVE · AMISH',
          backTitle: 'Nautanki No. 1',
          backBody: 'Happy Birthday to the most annoying person on campus!! - Amish'
        },
        {
          id: 'vault-onam',
          image: vedaOnamImg,
          caption: 'Certified Vedamma Energy',
          tilt: '2deg',
          tapeColor: 'marigold',
          backTag: 'HEARTFELT NOTE · VAISHALI',
          backTitle: 'Message from Vaishali:',
          backBody: 'Badi didi, whom i never rlly see as didi.\nHappy birthday laude🫶'
        }
      ]
    },
    {
      id: 'wrapped-finale',
      number: '04',
      title: 'Veda Wrapped · Edition 21',
      signText: 'WRAPPED · 21',
      badge: 'GRAND FINALE STORY',
      teaser: 'Top aliases, iconic route, noise award & keepsake card',
      stampLabel: 'OPEN WRAPPED',
      stampColor: 'teal',
      image: vedaDiwaliImg,
      trackProgress: 0.99,
      isWrappedTrigger: true
    }
  ],

  wrapped: {
    editionTag: 'EDITION 21 · DEC 15, 2026',
    aliases: [
      { rank: '#1', name: 'Vedamma', note: 'Chief Auntie & Mom Energy', pct: 100 },
      { rank: '#2', name: 'Gedasauras', note: 'Certified Campus Dinosaur', pct: 86 },
      { rank: '#3', name: 'The Millennial', note: 'Oldest of the Entire Lot', pct: 74 },
      { rank: '#4', name: 'Odia', note: 'Tier-3 Royalty', pct: 62 }
    ],
    route: {
      stops: ['IIM Sambalpur', 'Joda', 'IIM Sambalpur'],
      caption: '2 din ki chutti mai ghar chale jaana'
    },
    noiseQuiz: {
      prompt: 'Guess how much noise pollution you did:',
      options: ['50 dB', '800 dB', '30 dB', '5654 dB'],
      awardTitle: 'National ALL Odisha Noise Pollution Award',
      resultText:
        '5000 trillion billion let let ke maara, gira gira ke maara Decibles Noise Pollution !!!!!✨🔥🔥'
    },
    finale: {
      photo: vedaDiwaliImg,
      message: 'Happy Birthday Fam!',
      quote: '"21 is the age to make bad decisions" — Gedasauras !!'
    }
  }
};
