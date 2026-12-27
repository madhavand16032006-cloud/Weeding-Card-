import ArchitectBlueprintTemplate from './ArchitectBlueprint/index.tsx';
import AthangudiTileworkTemplate from './AthangudiTilework/index.tsx';
import BoardingPassTemplate from './BoardingPass/index.tsx';
import BotanicalHerbariumTemplate from './BotanicalHerbarium/index.tsx';
import CarnaticSabhaTemplate from './CarnaticSabha/index.tsx';
import CelestialObservatoryTemplate from './CelestialObservatory/index.tsx';
import ChettinadHeritageTemplate from './ChettinadHeritage/index.tsx';
import ChidambaramArchTemplate from './ChidambaramArch/index.tsx';
import CinemaPremiereTemplate from './CinemaPremiere/index.tsx';
import DeepamGalleryTemplate from './DeepamGallery/index.tsx';
import DivineBlessingsTemplate from './DivineBlessings/index.tsx';
import EternalEleganceTemplate from './EternalElegance/index.tsx';
import FestivalPassTemplate from './FestivalPass/index.tsx';
import FloralRomanceTemplate from './FloralRomance/index.tsx';
import GalleryRetrospectiveTemplate from './GalleryRetrospective/index.tsx';
import GlasshouseConservatoryTemplate from './GlasshouseConservatory/index.tsx';
import GrandCelebrationTemplate from './GrandCelebration/index.tsx';
import KaikudaiKolamTemplate from './KaikudaiKolam/index.tsx';
import KalyanaVirundhuTemplate from './KalyanaVirundhu/index.tsx';
import KanchiCurtainTemplate from './KanchiCurtain/index.tsx';
import KaraikudiPostcardsTemplate from './KaraikudiPostcards/index.tsx';
import KochiBackwatersTemplate from './KochiBackwaters/index.tsx';
import KooraiPattuTemplate from './KooraiPattu/index.tsx';
import LanternSkyTemplate from './LanternSky/index.tsx';
import MadrasBroadsheetTemplate from './MadrasBroadsheet/index.tsx';
import MaduraiGopuramTemplate from './MaduraiGopuram/index.tsx';
import MagazineIssueTemplate from './MagazineIssue/index.tsx';
import MaharajaRoyaleTemplate from './MaharajaRoyale/index.tsx';
import ManjalPathirigaiTemplate from './ManjalPathirigai/index.tsx';
import NoorNikahTemplate from './NoorNikah/index.tsx';
import OurLoveStoryTemplate from './OurLoveStory/index.tsx';
import PalaniHilltopTemplate from './PalaniHilltop/index.tsx';
import PalmLeafOlaiTemplate from './PalmLeafOlai/index.tsx';
import PanchangamCalendarTemplate from './PanchangamCalendar/index.tsx';
import PillayarpattiGopuramTemplate from './PillayarpattiGopuram/index.tsx';
import RailwayExpressTemplate from './RailwayExpress/index.tsx';
import RameswaramCorridorTemplate from './RameswaramCorridor/index.tsx';
import SacredVowsTemplate from './SacredVows/index.tsx';
import SeervaisaiChestsTemplate from './SeervaisaiChests/index.tsx';
import ShoreSunriseTemplate from './ShoreSunrise/index.tsx';
import SrirangamPrakaramTemplate from './SrirangamPrakaram/index.tsx';
import StorybookAtlasTemplate from './StorybookAtlas/index.tsx';
import TastingMenuTemplate from './TastingMenu/index.tsx';
import TeppakulamLotusTemplate from './TeppakulamLotus/index.tsx';
import ThanjavurVimanamTemplate from './ThanjavurVimanam/index.tsx';
import ThinnaiLedgerTemplate from './ThinnaiLedger/index.tsx';
import ThirumanaMangalyamTemplate from './ThirumanaMangalyam/index.tsx';
import ValavuMansionTemplate from './ValavuMansion/index.tsx';
import VinylSangeetTemplate from './VinylSangeet/index.tsx';
import WeddingPassportTemplate from './WeddingPassport/index.tsx';
import type { CSSProperties } from 'react';
import { getThemeFilterStyles } from '../utils/colorThemes.ts';
import type { TemplateRenderProps } from './shared/types.ts';

function renderTemplateBySlug(props: TemplateRenderProps) {
  switch (props.template.slug) {
    case 'thirumana-mangalyam':
      return <ThirumanaMangalyamTemplate {...props} />;
    case 'maharaja-royale':
      return <MaharajaRoyaleTemplate {...props} />;
    case 'floral-romance':
      return <FloralRomanceTemplate {...props} />;
    case 'eternal-elegance':
      return <EternalEleganceTemplate {...props} />;
    case 'divine-blessings':
      return <DivineBlessingsTemplate {...props} />;
    case 'chettinad-heritage':
      return <ChettinadHeritageTemplate {...props} />;
    case 'sacred-vows':
      return <SacredVowsTemplate {...props} />;
    case 'noor-nikah':
      return <NoorNikahTemplate {...props} />;
    case 'our-love-story':
      return <OurLoveStoryTemplate {...props} />;
    case 'grand-celebration':
      return <GrandCelebrationTemplate {...props} />;
    case 'madras-broadsheet':
      return <MadrasBroadsheetTemplate {...props} />;
    case 'boarding-pass':
      return <BoardingPassTemplate {...props} />;
    case 'palm-leaf-olai':
      return <PalmLeafOlaiTemplate {...props} />;
    case 'cinema-premiere':
      return <CinemaPremiereTemplate {...props} />;
    case 'vinyl-sangeet':
      return <VinylSangeetTemplate {...props} />;
    case 'botanical-herbarium':
      return <BotanicalHerbariumTemplate {...props} />;
    case 'kochi-backwaters':
      return <KochiBackwatersTemplate {...props} />;
    case 'lantern-sky':
      return <LanternSkyTemplate {...props} />;
    case 'magazine-issue':
      return <MagazineIssueTemplate {...props} />;
    case 'panchangam-calendar':
      return <PanchangamCalendarTemplate {...props} />;
    case 'athangudi-tilework':
      return <AthangudiTileworkTemplate {...props} />;
    case 'valavu-mansion':
      return <ValavuMansionTemplate {...props} />;
    case 'kalyana-virundhu':
      return <KalyanaVirundhuTemplate {...props} />;
    case 'koorai-pattu':
      return <KooraiPattuTemplate {...props} />;
    case 'thinnai-ledger':
      return <ThinnaiLedgerTemplate {...props} />;
    case 'pillayarpatti-gopuram':
      return <PillayarpattiGopuramTemplate {...props} />;
    case 'manjal-pathirigai':
      return <ManjalPathirigaiTemplate {...props} />;
    case 'seervaisai-chests':
      return <SeervaisaiChestsTemplate {...props} />;
    case 'kaikudai-kolam':
      return <KaikudaiKolamTemplate {...props} />;
    case 'karaikudi-postcards':
      return <KaraikudiPostcardsTemplate {...props} />;
    case 'railway-express':
      return <RailwayExpressTemplate {...props} />;
    case 'glasshouse-conservatory':
      return <GlasshouseConservatoryTemplate {...props} />;
    case 'carnatic-sabha':
      return <CarnaticSabhaTemplate {...props} />;
    case 'wedding-passport':
      return <WeddingPassportTemplate {...props} />;
    case 'architect-blueprint':
      return <ArchitectBlueprintTemplate {...props} />;
    case 'celestial-observatory':
      return <CelestialObservatoryTemplate {...props} />;
    case 'tasting-menu':
      return <TastingMenuTemplate {...props} />;
    case 'gallery-retrospective':
      return <GalleryRetrospectiveTemplate {...props} />;
    case 'storybook-atlas':
      return <StorybookAtlasTemplate {...props} />;
    case 'festival-pass':
      return <FestivalPassTemplate {...props} />;
    case 'madurai-gopuram':
      return <MaduraiGopuramTemplate {...props} />;
    case 'thanjavur-vimanam':
      return <ThanjavurVimanamTemplate {...props} />;
    case 'teppakulam-lotus':
      return <TeppakulamLotusTemplate {...props} />;
    case 'rameswaram-corridor':
      return <RameswaramCorridorTemplate {...props} />;
    case 'kanchi-curtain':
      return <KanchiCurtainTemplate {...props} />;
    case 'srirangam-prakaram':
      return <SrirangamPrakaramTemplate {...props} />;
    case 'shore-sunrise':
      return <ShoreSunriseTemplate {...props} />;
    case 'chidambaram-arch':
      return <ChidambaramArchTemplate {...props} />;
    case 'palani-hilltop':
      return <PalaniHilltopTemplate {...props} />;
    case 'deepam-gallery':
      return <DeepamGalleryTemplate {...props} />;
    default:
      return <EternalEleganceTemplate {...props} />;
  }
}

export function TemplateRenderer(props: TemplateRenderProps) {
  const filterStyles = getThemeFilterStyles(props.template.slug, props.template.palette, props.theme);

  if (!filterStyles) {
    return renderTemplateBySlug(props);
  }

  const wrapperStyle = {
    filter: filterStyles.outerFilter,
    transition: 'filter 260ms ease',
    '--omtecho-img-counter': filterStyles.imgCounterFilter || 'none',
  } as CSSProperties;

  return (
    <div data-omtecho-recolor="true" className="min-h-full w-full" style={wrapperStyle}>
      {renderTemplateBySlug(props)}
    </div>
  );
}

