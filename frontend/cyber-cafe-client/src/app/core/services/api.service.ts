import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Area, AreaRequest, Machine } from '../models/machine.model';

const API_BASE_URL = 'http://localhost:18000/api/v1';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    let headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    
    return headers;
  }

  // Authentication
  login(gid: number, account: string, password: string): Observable<any> {
    return this.http.post(`${API_BASE_URL}/auth/login`, { gid, account, password });
  }

  // Online Users
  getOnlineUsers(): Observable<any> {
    return this.http.get(`${API_BASE_URL}/cashier/online-users`, { headers: this.getHeaders() });
  }

  stopAllCost(): Observable<any> {
    return this.http.post(`${API_BASE_URL}/cashier/online-users/stop-cost`, {}, { headers: this.getHeaders() });
  }

  logoffUser(gid: number, memberId: number, isFromCashier: boolean = true, force: boolean = false, isNoteClient: boolean = false): Observable<any> {
    return this.http.post(`${API_BASE_URL}/cashier/members/${memberId}/logoff`, 
      { gid, memberId, isFromCashier, force, isNoteClient }, 
      { headers: this.getHeaders() });
  }

  // Members
  getMembers(query?: string): Observable<any> {
    const params = new HttpParams();
    if (query) {
      params.set('query', query);
    }
    return this.http.get(`${API_BASE_URL}/cashier/members`, { 
      headers: this.getHeaders(),
      params
    });
  }

  getMemberById(memberId: number): Observable<any> {
    return this.http.get(`${API_BASE_URL}/cashier/members/${memberId}`, { headers: this.getHeaders() });
  }

  getMemberByAccount(account: string): Observable<any> {
    return this.http.get(`${API_BASE_URL}/cashier/members/by-account`, { 
      headers: this.getHeaders(),
      params: { account }
    });
  }

  getMemberByCode(contype: string, code: string): Observable<any> {
    return this.http.get(`${API_BASE_URL}/cashier/members/by-code`, { 
      headers: this.getHeaders(),
      params: { contype, code }
    });
  }

  getMemberId(query: string): Observable<any> {
    return this.http.get(`${API_BASE_URL}/cashier/members/member-id`, { 
      headers: this.getHeaders(),
      params: { query }
    });
  }

  addMember(member: any): Observable<any> {
    return this.http.post(`${API_BASE_URL}/cashier/members`, member, { headers: this.getHeaders() });
  }

  updateMember(memberId: number, member: any): Observable<any> {
    return this.http.put(`${API_BASE_URL}/cashier/members/${memberId}`, member, { headers: this.getHeaders() });
  }

  chargeMember(memberId: number, data: any): Observable<any> {
    return this.http.post(`${API_BASE_URL}/cashier/members/${memberId}/charge`, data, { headers: this.getHeaders() });
  }

  updatePassword(memberId: number, newPwd: string): Observable<any> {
    return this.http.put(`${API_BASE_URL}/cashier/members/${memberId}/password`, { newPwd }, { headers: this.getHeaders() });
  }

  syncMember(memberId: number): Observable<any> {
    return this.http.post(`${API_BASE_URL}/cashier/members/${memberId}/sync`, {}, { headers: this.getHeaders() });
  }

  activateMember(request: any): Observable<any> {
    return this.http.post(`${API_BASE_URL}/cashier/members/activate`, request, { headers: this.getHeaders() });
  }

  changeMemberPc(memberId: number, pcName: string, areaId: number): Observable<any> {
    return this.http.put(`${API_BASE_URL}/cashier/members/${memberId}/machine`, { pcName, areaId }, { headers: this.getHeaders() });
  }

  changeToWeek(memberId: number): Observable<any> {
    return this.http.put(`${API_BASE_URL}/cashier/members/${memberId}/pricing/week`, {}, { headers: this.getHeaders() });
  }

  convertPricing(memberId: number, data: any): Observable<any> {
    return this.http.post(`${API_BASE_URL}/cashier/members/${memberId}/pricing/convert`, data, { headers: this.getHeaders() });
  }

  payOrder(memberId: number, orderId: number, orderCost: number, baseCost: number): Observable<any> {
    return this.http.post(`${API_BASE_URL}/cashier/members/${memberId}/pay-order`, 
      { orderId, orderCost, baseCost }, 
      { headers: this.getHeaders() });
  }

  // Machines and areas
  getMachines(gid: number): Observable<Machine[]> {
    return this.http.get<Machine[]>(`${API_BASE_URL}/cashier/machines`, {
      headers: this.getHeaders(),
      params: { gid }
    });
  }

  getAreas(gid: number): Observable<Area[]> {
    return this.http.get<Area[]>(`${API_BASE_URL}/cashier/areas`, {
      headers: this.getHeaders(),
      params: { gid }
    });
  }

  createArea(gid: number, request: AreaRequest): Observable<Area> {
    return this.http.post<Area>(`${API_BASE_URL}/cashier/areas`, request, {
      headers: this.getHeaders(),
      params: { gid }
    });
  }

  updateArea(gid: number, areaId: number, request: AreaRequest): Observable<Area> {
    return this.http.put<Area>(`${API_BASE_URL}/cashier/areas/${areaId}`, request, {
      headers: this.getHeaders(),
      params: { gid }
    });
  }

  deleteArea(gid: number, areaId: number): Observable<void> {
    return this.http.delete<void>(`${API_BASE_URL}/cashier/areas/${areaId}`, {
      headers: this.getHeaders(),
      params: { gid }
    });
  }

  // Client endpoints
  pcHeartbeat(request: any): Observable<any> {
    return this.http.post(`${API_BASE_URL}/client/heartbeat`, request);
  }

  pcLogin(request: any): Observable<any> {
    return this.http.post(`${API_BASE_URL}/client/login`, request);
  }

  getUser(memberId: number): Observable<any> {
    return this.http.get(`${API_BASE_URL}/client/users/${memberId}`);
  }

  changePc(memberId: number, pcName: string, areaId: number): Observable<any> {
    return this.http.put(`${API_BASE_URL}/client/users/${memberId}/machine`, { pcName, areaId });
  }

  activateUser(request: any): Observable<any> {
    return this.http.post(`${API_BASE_URL}/client/members/activate`, request);
  }

  syncUser(memberId: number): Observable<any> {
    return this.http.post(`${API_BASE_URL}/client/users/sync`, {}, { params: { memberId } });
  }

  logoff(request: any): Observable<any> {
    return this.http.post(`${API_BASE_URL}/client/logoff`, request);
  }

  // Duty
  getDutyData(params: any): Observable<any> {
    return this.http.get(`${API_BASE_URL}/cashier/duty`, { 
      headers: this.getHeaders(),
      params
    });
  }

  submitDutyData(data: any): Observable<any> {
    return this.http.post(`${API_BASE_URL}/cashier/duty`, data, { headers: this.getHeaders() });
  }
}
