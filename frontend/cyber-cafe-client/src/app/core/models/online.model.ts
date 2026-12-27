export interface OnlineUser {
  memberId: number;
  account: string;
  memberName: string;
  machineName: string;
  areaName: string;
  onlineStartTime: string;
  nextCostTimestamp: string;
  lastCostTimestamp: string;
  allHadCost: number;
  baseBalance: number;
  awardBalance: number;
  cashBalance: number;
  ruleType: number;
  ruleId: number;
  internetTime: number;
}

export interface OnlineUserResponse {
  memberId: number;
  account: string;
  memberName: string;
  machineName: string;
  areaName: string;
  onlineStartTime: string;
  nextCostTimestamp: string;
  lastCostTimestamp: string;
  allHadCost: number;
  baseBalance: number;
  awardBalance: number;
  cashBalance: number;
  ruleType: number;
  ruleId: number;
  internetTime: number;
}

export interface UserInfoResponse {
  memberId: number;
  account: string;
  memberName: string;
  baseBalance: number;
  awardBalance: number;
  cashBalance: number;
  isOnline: boolean;
  machineName: string;
  areaName: string;
  onlineStartTime: string;
  ruleType: number;
  ruleId: number;
  allHadCost: number;
  gid: number;
}

export interface LogoffRequest {
  gid: number;
  memberId: number;
  isFromCashier: boolean;
  force: boolean;
  isNoteClient: boolean;
}

export interface ChangePcRequest {
  pcName: string;
  areaId: number;
}

export interface ActiveUserRequest {
  gid: number;
  memberId: number;
  areaId: number;
  machineName: string;
  durationId?: number;
  periodId?: number;
}

export interface PcLoginRequest {
  gid: number;
  memberId: number;
  pcName: string;
  password: string;
}
