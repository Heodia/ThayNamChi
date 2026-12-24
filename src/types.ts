export type NavSection =
  | 'dashboard'
  | 'good-days'
  | 'fortune'
  | 'face-vision'
  | 'palm-vision'
  | 'custom-reading'
  | 'history'
  | 'settings';

export type ReadingStyle = 'truyen_thong' | 'hien_dai';

export interface UserProfile {
  id: string;
  name: string;
  birthDate: string; // YYYY-MM-DD
  birthHourId: string;
  gender: 'Nam' | 'Nữ';
  dominantHand: 'Tay Phải' | 'Tay Trái';
  isDefault?: boolean;
}

export interface GuestAccount {
  id: string;
  tucDanh: string;
  gender?: 'Nam' | 'Nữ';
  birthDate?: string; // YYYY-MM-DD
  birthHourId?: string;
  createdAt: string;
  lastActiveAt: string;
}

export interface GuestIntakeInfo {
  tucDanh: string;
  gender: 'Nam' | 'Nữ';
  birthDate: string; // YYYY-MM-DD
  birthHourId: string;
}

export interface ReferenceDocument {
  id: string;
  domain: 'face' | 'palm';
  title: string;
  sourceLabel: string;
  content: string;
  enabled: boolean;
  isBuiltIn?: boolean;
}

export interface CitedReferenceItem {
  sourceTitle: string;
  appliedRule: string;
}

export interface AppSettings {
  autoSaveHistory: boolean;
  soundEnabled: boolean;
  readingStyle: ReadingStyle;
  defaultBirthYear: number;
  defaultGender: 'Nam' | 'Nữ';
  defaultDominantHand: 'Tay Phải' | 'Tay Trái';
}

export interface FaceAnalysisResult {
  isValidPortrait: boolean;
  validationNote: string;
  summary: string;
  nguHanhHinhCuc: {
    element: string;
    description: string;
  };
  tamDinh: {
    thuongDinh: string;
    trungDinh: string;
    haDinh: string;
    balanceAssessment: string;
  };
  nguQuan: {
    name: string;
    observation: string;
    meaning: string;
  }[];
  thapNhiCungHighlights: {
    palace: string;
    insight: string;
  }[];
  strengths: string[];
  cautions: string[];
  birthAlignmentNote?: string;
  citedReferences: CitedReferenceItem[];
  thayNamAdvice: string;
}

export type PalmTopicKey = 'suc_khoe' | 'tinh_duyen' | 'su_nghiep' | 'tien_bac' | 'con_cai';

export type PalmTimeframe = 'ca_hai' | 'hien_tai' | 'tuong_lai';

export interface PalmTopicReading {
  topic: PalmTopicKey;
  title: string;
  basis: string;
  assessment: string;
  presentOutlook?: string;
  futureOutlook?: string;
  advice: string;
}

export interface PalmAnalysisResult {
  isValidPalm: boolean;
  validationNote: string;
  summary: string;
  handShapeElement: {
    typeName: string;
    description: string;
  };
  mainLines: {
    name: string;
    observation: string;
    meaning: string;
  }[];
  secondaryLines: {
    name: string;
    insight: string;
  }[];
  prominentMounts: {
    mount: string;
    meaning: string;
  }[];
  topicReadings?: PalmTopicReading[];
  specialMarks: string;
  strengths: string[];
  cautions: string[];
  birthAlignmentNote?: string;
  citedReferences: CitedReferenceItem[];
  thayNamAdvice: string;
}

export interface FortuneAIResult {
  tongQuan: string;
  vanTrinhNgay: string;
  vanTrinhThang: string;
  vanTrinhNam: string;
  congViecTaiLoc: string;
  tinhCamGiaDao: string;
  goiYHanhDong: string[];
  thayNamAdvice: string;
}

export type CustomReadingTopic =
  | 'tong_hop'
  | 'suc_khoe'
  | 'tinh_duyen'
  | 'su_nghiep'
  | 'tien_bac'
  | 'con_cai'
  | 'gia_dao'
  | 'quyet_dinh';

export interface CustomReadingResult {
  title: string;
  directAnswer: string;
  lySoFoundation: string;
  presentInsight: string;
  futureOutlook: string;
  deepPoints: {
    heading: string;
    detail: string;
  }[];
  actionSteps: string[];
  suggestedFollowUps: string[];
  thayNamAdvice: string;
}


export type HistoryCategory =
  | 'good-days'
  | 'fortune'
  | 'face-vision'
  | 'palm-vision'
  | 'custom-reading';

export interface HistoryRecord {
  id: string;
  category: HistoryCategory;
  title: string;
  subtitle: string;
  createdAt: string;
  summary: string;
  details: string[];
  advice?: string;
}
