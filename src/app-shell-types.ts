export type IconMarkup = (name: string, size?: number) => string;
export interface TypographyModel {
  fontGroups: [string, string[]][];
  font: string;
  size: number;
  dateFormat: string;
  dateFormats: [string, string][];
  rangeHtml: string;
  advancedHtml: string;
}
export interface AppShellModel {
  saveStatus?: { message: string; saved: boolean; error: boolean };
  basePath: string;
  title: string;
  activeResumeId: string;
  tab: string;
  mobilePreviewExpanded: boolean;
  editorViewKey: string;
  editorHeading: { title: string; description: string };
  searchHtml: string;
  editorHtml: string;
  informationHtml: string;
  resumesHtml: string;
  resumeTabsHtml: string;
  dialogsHtml: string;
  paper: string;
  pageCount?: number;
  zoom: number;
  zoomMode: string;
  canUndo: boolean;
  canRedo: boolean;
  icon: IconMarkup;
  typography?: TypographyModel;
}
export interface AppShellSnapshot {
  model: AppShellModel | null;
  revision: number;
}
