export type ScanType = 'text' | 'audio' | 'video' | 'link';
export type ScanStatus = 'safe' | 'caution' | 'danger';

export interface Scan {
  id?: string;
  userId: string;
  type: ScanType;
  content: string;
  trustScore: number;
  status: ScanStatus;
  breakdown: string[];
  createdAt: string;
}

export interface AnalysisResult {
  trustScore: number;
  status: ScanStatus;
  breakdown: string[];
}
