export interface Machine {
  machineID: number;
  machineName: string;
  areaId: number;
  state: number;
  mac: string;
  ip: string;
  ipMask: string;
  gid: number;
}

export interface Area {
  areaId: number;
  areaName: string;
  roomType: number;
  gid: number;
}

export interface AreaRequest {
  areaName: string;
  roomType: number;
}

export interface AreaRow extends Area {
  machineCount: number;
}

export interface PcHeartbeatRequest {
  memberID: number;
  pcName: string;
  pcIp: string;
  pcMac: string;
}
