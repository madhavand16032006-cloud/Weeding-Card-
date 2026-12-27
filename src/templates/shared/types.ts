import type {
  InvitationContent,
  InvitationLanguage,
  InvitationThemeConfig,
  TemplateConfig,
} from '../../types/index.ts';

export interface PublicWish {
  id: string;
  guestName: string;
  message: string;
  createdAt: string;
}

export interface TemplateRenderProps {
  template: Pick<
    TemplateConfig,
    'id' | 'slug' | 'name' | 'tamilName' | 'palette' | 'headingFont' | 'bodyFont' | 'openingStyle' | 'artworkUrl' | 'category'
  >;
  content: InvitationContent;
  theme: InvitationThemeConfig;
  language: InvitationLanguage;
  publicWishes?: PublicWish[];
  invitationSlug?: string;
  mode: 'live' | 'preview' | 'editor';
  skipOpening?: boolean;
  onRsvpSubmitted?: (guestName: string) => void;
}
