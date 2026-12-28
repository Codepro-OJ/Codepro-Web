// Vietnamese fallback shown only when the server returns no message of its own.
function fallbackMessageForStatus(status) {
  if (status === 401) return 'Bạn cần đăng nhập để thực hiện thao tác này.';
  if (status === 403) return 'Bạn không có quyền thực hiện thao tác này.';
  if (status === 404) return 'Không tìm thấy dữ liệu bạn yêu cầu.';
  if (status === 429) return 'Bạn thao tác quá nhanh. Vui lòng đợi một lát rồi thử lại.';
  if (status >= 500) return 'Máy chủ đang gặp sự cố. Vui lòng thử lại sau ít phút.';
  return `Yêu cầu chưa thành công (mã lỗi ${status}). Vui lòng thử lại.`;
}

class ApiClient {
  constructor(baseUrl) {
    this.baseUrl = baseUrl || (typeof CONFIG !== 'undefined' ? CONFIG.API_BASE_URL : '/api/v2');
  }

  async request(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(token ? { 'Authorization': `Token ${token}` } : {}),
      ...options.headers
    };

    try {
      const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
      const response = await fetch(`${this.baseUrl}${cleanEndpoint}`, {
        ...options,
        headers
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        return {
          success: false,
          status: response.status,
          error: (data && data.error) ? data.error : { message: fallbackMessageForStatus(response.status) }
        };
      }
      return { success: true, status: response.status, ...(data || {}) };
    } catch (err) {
      console.error(`[API ERROR] ${endpoint}:`, err);
      return { success: false, status: 0, error: { message: 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.' } };
    }
  }

  get(endpoint) { return this.request(endpoint, { method: 'GET' }); }
  post(endpoint, data) { return this.request(endpoint, { method: 'POST', body: JSON.stringify(data) }); }
  put(endpoint, data) { return this.request(endpoint, { method: 'PUT', body: JSON.stringify(data) }); }
  delete(endpoint) { return this.request(endpoint, { method: 'DELETE' }); }
}

const api = new ApiClient();
