export interface PeriodPrice {
  ruleId: number;
  areaId: number;
  memberType: number;
  startTime: number;
  endTime: number;
  price: number;
  periodTime: number;
  byType: number;
  typeFlag: number;
  gid: number;
}

export interface PeriodPriceRequest {
  areaId: number;
  memberType: number;
  startTime: number;
  endTime: number;
  price: number;
  periodTime: number;
  byType: number;
  typeFlag: number;
}

export interface PeriodPriceResponse {
  ruleId: number;
  areaId: number;
  memberType: number;
  startTime: number;
  endTime: number;
  price: number;
  periodTime: number;
  byType: number;
  typeFlag: number;
  gid: number;
}
