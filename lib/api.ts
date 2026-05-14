// API Client untuk komunikasi dengan Laravel Backend
// Base URL: http://127.0.0.1:8000/api — MBG Finance

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

interface ApiRequestOptions extends RequestInit {
  headers?: Record<string, string>;
}

export class ApiClient {
  static getAuthToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('authToken');
    }
    return null;
  }

  static setAuthToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('authToken', token);
    }
  }

  static removeAuthToken(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
    }
  }

  static async request<T = any>(
    endpoint: string,
    options: ApiRequestOptions = {}
  ): Promise<{ success: boolean; data?: T; error?: string; message?: string }> {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = this.getAuthToken();

    const headers: Record<string, string> = {
      'Accept': 'application/json',
      ...options.headers,
    };

    // Tambahkan token jika ada
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        credentials: 'include', // Include cookies for Sanctum
      });

      const contentType = response.headers.get('content-type');
      let responseData: any = {};

      if (contentType?.includes('application/json')) {
        responseData = await response.json();
      }

      if (!response.ok) {
        // Jika 401 Unauthorized, hapus token
        if (response.status === 401) {
          this.removeAuthToken();
        }

        return {
          success: false,
          error: responseData.message || `HTTP ${response.status}: ${response.statusText}`,
        };
      }

      return {
        success: true,
        data: responseData.data || responseData,
        message: responseData.message,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  // Auth Endpoints
  static login(email: string, password: string) {
    return this.request('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
  }

  static logout() {
    return this.request('/auth/logout', {
      method: 'POST',
    });
  }

  static getProfile() {
    return this.request('/auth/me', {
      method: 'GET',
    });
  }

  // ── Dashboard ──
  static getDashboardSummary() {
    return this.request('/dashboard/summary', { method: 'GET' });
  }

  static getDashboardCashflow(period = 'monthly', year?: number) {
    const params = new URLSearchParams({ period, ...(year ? { year: String(year) } : {}) });
    return this.request(`/dashboard/cashflow?${params}`, { method: 'GET' });
  }

  static getDashboardCategories(month?: number, year?: number) {
    const params = new URLSearchParams({
      ...(month ? { month: String(month) } : {}),
      ...(year ? { year: String(year) } : {}),
    });
    return this.request(`/dashboard/categories?${params}`, { method: 'GET' });
  }

  static getTransactions(params?: Record<string, any>) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/transactions${queryString ? '?' + queryString : ''}`, {
      method: 'GET',
    });
  }

  static getMembers(params?: Record<string, any>) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/members${queryString ? '?' + queryString : ''}`, {
      method: 'GET',
    });
  }

  static getPayroll(params?: Record<string, any>) {
    const queryString = params ? new URLSearchParams(params).toString() : '';
    return this.request(`/payroll${queryString ? '?' + queryString : ''}`, { method: 'GET' });
  }

  static getPayrollDetail(id: number) {
    return this.request(`/payroll/${id}`, { method: 'GET' });
  }

  static createPayroll(data: Record<string, any>) {
    return this.request('/payroll', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  }

  static publishPayroll(id: number) {
    return this.request(`/payroll/${id}/publish`, { method: 'PUT' });
  }

  static markPayrollPaid(id: number) {
    return this.request(`/payroll/${id}/mark-paid`, { method: 'PUT' });
  }

  static deletePayroll(id: number) {
    return this.request(`/payroll/${id}`, { method: 'DELETE' });
  }

  // ── Members ──
  static getMemberDetail(id: number) {
    return this.request(`/members/${id}`, { method: 'GET' });
  }

  static createMember(data: Record<string, any>) {
    return this.request('/members', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  }

  static updateMember(id: number, data: Record<string, any>) {
    return this.request(`/members/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  }

  static deleteMember(id: number) {
    return this.request(`/members/${id}`, { method: 'DELETE' });
  }

  // ── Transactions ──
  static createTransaction(data: Record<string, any>) {
    return this.request('/transactions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  }

  static updateTransaction(id: number, data: Record<string, any>) {
    return this.request(`/transactions/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  }

  static deleteTransaction(id: number) {
    return this.request(`/transactions/${id}`, { method: 'DELETE' });
  }

  static approveTransaction(id: number) {
    return this.request(`/transactions/${id}/approve`, { method: 'PUT' });
  }

  static rejectTransaction(id: number) {
    return this.request(`/transactions/${id}/reject`, { method: 'PUT' });
  }

  // ── Categories ──
  static getCategories() {
    return this.request('/categories', { method: 'GET' });
  }

  // ── Fund Requests ──
  static getFundRequests(params?: Record<string, any>) {
    const queryString = params ? new URLSearchParams(params).toString() : '';
    return this.request(`/fund-requests${queryString ? '?' + queryString : ''}`, { method: 'GET' });
  }

  // ── Notifications ──
  static getNotifications() {
    return this.request('/notifications', { method: 'GET' });
  }

  static markNotificationRead(id: number) {
    return this.request(`/notifications/${id}/read`, { method: 'PUT' });
  }

  static markAllNotificationsRead() {
    return this.request('/notifications/read-all', { method: 'PUT' });
  }

  // ── Reports ──
  static getReportSummary(params?: Record<string, any>) {
    const queryString = params ? new URLSearchParams(params).toString() : '';
    return this.request(`/reports/summary${queryString ? '?' + queryString : ''}`, { method: 'GET' });
  }

  // ── Profile ──
  static updateProfile(data: Record<string, any>) {
    return this.request('/auth/profile', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  }

  static changePassword(data: { current_password: string; new_password: string; new_password_confirmation: string }) {
    return this.request('/auth/change-password', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  }

  // ── Fund Requests ──
  static createFundRequest(data: Record<string, any>) {
    return this.request('/fund-requests', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  }

  static approveFundRequest(id: number) {
    return this.request(`/fund-requests/${id}/approve`, { method: 'PUT' });
  }

  static rejectFundRequest(id: number, rejection_reason: string) {
    return this.request(`/fund-requests/${id}/reject`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rejection_reason }) });
  }

  static deleteFundRequest(id: number) {
    return this.request(`/fund-requests/${id}`, { method: 'DELETE' });
  }

  // ── Report Exports ──
  static getReportExportUrl(format: 'pdf' | 'excel', params?: Record<string, any>) {
    const queryString = params ? new URLSearchParams(params).toString() : '';
    const base = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';
    return `${base}/reports/export/${format}${queryString ? '?' + queryString : ''}`;
  }

  // ── Delete Notification ──
  static deleteNotification(id: number) {
    return this.request(`/notifications/${id}`, { method: 'DELETE' });
  }
}
