export interface AeItem {
  aeid: string;
  srNo: any;
  aeString?: string;
  auditableString?: string;
  residualRiskRating?: string;
  groupedAeDetails: GroupedAeDetail[];
}

export interface GroupedAeDetail {
  fy: string;
  flag?: 'Y' | 'N';
  active?: 'N';
}

export interface StgeWiseBkUp {
  aeid: string;
  auditableString?: string;
  stageDetails: StageDetails[];
}

export interface StageDetails {
  srNo: string;
  stageKey: string;
  stageValue: number;
}