export interface PeriodPrice {
  ruleId: number;
  areaId: number;
  memberType: number;
  startTime: number;
  endTime: number;
  price: number;
  gid: number;
}

export interface PeriodPriceRequest {
  areaId: number;
  memberType: number;
  startTime: number;
  endTime: number;
  price: number;
}

export interface PeriodPriceResponse {
  ruleId: number;
  areaId: number;
  memberType: number;
  startTime: number;
  endTime: number;
  price: number;
  gid: number;
}
