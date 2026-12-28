import { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { Icon } from '@/components/Icon';
import { api, useApi } from '@/lib/api';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Bảo Mật & Chống Tấn Công DoS/DDoS | CodeProOJ Security Operations Center',
  css: [
    '/frontend/css/global/icons.css', '/frontend/css/global/reset.css', '/frontend/css/global/variables.css',
    '/frontend/css/global/typography.css', '/frontend/css/global/common.css', '/frontend/css/components/navbar.css',
    '/frontend/css/components/card.css', '/frontend/css/components/table.css', '/frontend/css/responsive/mobile.css',
    '/frontend/css/admin/dashboard.css', '/frontend/css/pages/admin-system-security.css',
    '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css',
  ],
};

type Mode = 'normal' | 'high' | 'under_attack';

/** Shape of securityDefense.getSecurityReport() in apps/web/security.js. */
interface Report {
  mode: Mode;
  stats: { blockedDDoS?: number; blockedBots?: number; blockedProbes?: number; blockedSpoofedIps?: number };
  activeJails: { ip: string; reason?: string; remainingSec: number }[];
  recentAttacks: { id: string; timestamp?: string; ip: string; type: string; path?: string; userAgent?: string }[];
  blacklist: string[];
}

type ConfigBody = { action: string; mode?: Mode; ip?: string; reason?: string; durationMs?: number };
const postConfig = (body: ConfigBody) => api<{ message: string }>('/api/v2/admin/security/config', { method: 'POST', body });

// Limits copied from SecurityDefenseSystem.inspect(): requests per 5-second window per IP.
const MODES: { mode: Mode; title: string; color: string; beacon: string; name: string; sub: string; desc: string }[] = [
  { mode: 'normal', title: '1. TIÊU CHUẨN (Normal)', color: 'var(--color-success)', beacon: 'beacon-green', name: 'TIÊU CHUẨN', sub: 'Giới hạn 100 yêu cầu/5 giây • Jail 15 phút',
    desc: 'Dành cho vận hành hàng ngày. Tối đa 100 yêu cầu mỗi 5 giây cho một IP. Tự động tạm giam IP vi phạm 15 phút.' },
  { mode: 'high', title: '2. CẢNH GIÁC CAO (High Defense)', color: 'var(--color-warning)', beacon: 'beacon-yellow', name: 'CẢNH GIÁC CAO', sub: '35 yêu cầu API/5 giây • Jail 15 phút',
    desc: 'Dành cho thời gian diễn ra kỳ thi quan trọng. Giới hạn 35 yêu cầu API (80 tệp tĩnh) mỗi 5 giây. Khóa IP vi phạm 15 phút.' },
  { mode: 'under_attack', title: '3. ĐANG BỊ TẤN CÔNG (Under Attack)', color: 'var(--color-danger)', beacon: 'beacon-red', name: 'ĐANG BỊ TẤN CÔNG', sub: 'Khẩn cấp: 15 yêu cầu API/5 giây • Jail 30 phút',
    desc: 'Chế độ khẩn cấp. Siết chặt 15 yêu cầu API (40 tệp tĩnh) mỗi 5 giây, khóa IP vi phạm 30 phút.' },
];

function attackLabel(type: string): [string, string] {
  if (type.includes('DDOS')) return ['badge-attack-ddos', 'DDoS Flood'];
  if (type.includes('SCANNER')) return ['badge-attack-bot', 'Scanner Bot'];
  if (type.includes('PROBE')) return ['badge-attack-probe', 'Honeypot Probe'];
  if (type.includes('FAKE') || type.includes('MALFORMED')) return ['badge-attack-fakeip', 'Fake/Malformed IP'];
  if (type.includes('WARNING')) return ['badge-attack-warn', '⚠️ Rate Limit Warn'];
  return ['badge-attack-warn', type];
}

function Security() {
  const stats = useApi<{ data: Report }>('/api/v2/admin/security/stats');
  const [busy, setBusy] = useState(false);
  const [ip, setIp] = useState('');
  const [action, setAction] = useState('blacklist_ip');
  const [reason, setReason] = useState('');
  const { reload } = stats;

  // Realtime SOC monitor: the gateway keeps these counters in memory only.
  useEffect(() => {
    const timer = setInterval(() => { void reload(); }, 3000);
    return () => clearInterval(timer);
  }, [reload]);

  async function send(body: ConfigBody, showMessage = true) {
    setBusy(true);
    try {
      const result = await postConfig(body);
      if (showMessage) alert(result.message);
      void reload();
      return true;
    } catch (error) {
      alert((error as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  const report = stats.data?.data;
  const mode = report?.mode || 'normal';
  const current = MODES.find(item => item.mode === mode)!;
  const counters = report?.stats || {};
  const blacklist = report?.blacklist || [];
  // A blacklisted IP is also jailed for a year; list it once.
  const jails = (report?.activeJails || []).filter(jail => !blacklist.includes(jail.ip));
  const blocked = blacklist.length + jails.length;
  const bots = (counters.blockedBots || 0) + (counters.blockedProbes || 0) + (counters.blockedSpoofedIps || 0);

  function setMode(next: Mode) {
    if (next === 'under_attack' && mode !== 'under_attack' && !confirm(t('BẬT CHẾ ĐỘ UNDER ATTACK?\n\nMọi IP vượt 15 yêu cầu API mỗi 5 giây sẽ bị phong tỏa ngay lập tức. Bạn có chắc chắn?'))) return;
    void send({ action: 'set_mode', mode: next }, false);
  }

  async function applyIpAction() {
    if (!ip.trim()) return alert(t('Vui lòng nhập địa chỉ IP hợp lệ.'));
    if (await send({ action, ip: ip.trim(), reason: reason.trim() || 'Admin manual action', durationMs: 1800000 })) setIp('');
  }

  return (
    <>
      <div className="admin-topbar">
        <div className="topbar-title">
          <h1><Icon name="shield" /> Trung Tâm Phòng Thủ &amp; Bảo Mật WAF</h1>
          <p>Hệ thống lá chắn tự động chống tấn công DoS/DDoS, lọc IP giả mạo, chặn bot scanner và bảo vệ cụm máy chấm.</p>
        </div>
        <div className="topbar-actions">
          <div className="pulse-pill" role="status">
            <span className={`status-beacon ${current.beacon}`} />
            <span style={{ color: mode === 'under_attack' ? 'var(--color-danger)' : mode === 'high' ? 'var(--color-warning)' : 'var(--color-success)' }}>
              {mode === 'under_attack' ? 'CẢNH BÁO: UNDER ATTACK' : `CHẾ ĐỘ: ${current.name}`}
            </span>
          </div>
          <button type="button" className="btn-top" disabled={busy || !report} onClick={() => setMode(mode === 'under_attack' ? 'normal' : 'under_attack')}
            style={{ background: mode === 'under_attack' ? '#10b981' : '#dc2626', color: '#fff' }}>
            {mode === 'under_attack' ? 'HẠ VỀ BÌNH THƯỜNG' : 'BẬT UNDER ATTACK'}
          </button>
          <button type="button" onClick={() => void reload()} className="btn-top btn-top-secondary">Làm mới ngay</button>
        </div>
      </div>
      {stats.error && <p role="alert" style={{ color: 'var(--color-danger)' }}>{`⚠ Không tải được dữ liệu bảo mật: ${stats.error.message}`}</p>}

      <div className="stat-row">
        <div className="stat-card sc-blue">
          <div className="sc-hdr"><span><Icon name="shield" /> Trạng thái WAF</span><span>{report ? current.name : 'MODE'}</span></div>
          <div className="sc-val" style={{ fontSize: '1.8rem', textTransform: 'uppercase' }}>{report ? mode : '—'}</div>
          <div className="sc-sub">{current.sub}</div>
        </div>
        <div className="stat-card sc-red">
          <div className="sc-hdr"><span>Chặn Tấn Công DoS</span><span>THROTTLED</span></div>
          <div className="sc-val" style={{ color: 'var(--color-danger)' }}>{report ? (counters.blockedDDoS || 0).toLocaleString() : '—'}</div>
          <div className="sc-sub">Yêu cầu bị chặn mã HTTP 429</div>
        </div>
        <div className="stat-card sc-purple">
          <div className="sc-hdr"><span>Chặn Bot &amp; Scanner</span><span>BLOCKED</span></div>
          <div className="sc-val" style={{ color: 'var(--color-accent)' }}>{report ? bots.toLocaleString() : '—'}</div>
          <div className="sc-sub">{`${counters.blockedBots || 0} bots, ${counters.blockedProbes || 0} probes, ${counters.blockedSpoofedIps || 0} fake IPs`}</div>
        </div>
        <div className="stat-card sc-yellow">
          <div className="sc-hdr"><span><Icon name="lock" /> IP Đang Bị Phong Tỏa</span><span>JAILED</span></div>
          <div className="sc-val" style={{ color: 'var(--color-warning)' }}>{report ? blocked : '—'}</div>
          <div className="sc-sub">{`${jails.length} tạm khóa, ${blacklist.length} cấm vĩnh viễn`}</div>
        </div>
      </div>

      <div className="panel-box" style={{ marginBottom: '1.5rem' }}>
        <div className="panel-hdr">
          <h3><Icon name="settings" /> Cấu Hình Chế Độ Phòng Vệ Thời Gian Thực</h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Thay đổi sẽ có hiệu lực tức thì trên toàn bộ hệ thống</span>
        </div>
        <div className="panel-bdy">
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.25rem' }} role="radiogroup" aria-label="Chế độ phòng vệ">
            {MODES.map(item => (
              <button key={item.mode} type="button" role="radio" aria-checked={item.mode === mode} disabled={busy || !report}
                className={`mode-btn${report && item.mode === mode ? ` active-${item.mode}` : ''}`} onClick={() => setMode(item.mode)} style={{ font: 'inherit', color: 'inherit' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: item.color, marginBottom: '0.35rem' }}>
                  <span className={`status-beacon ${item.beacon}`} /> {item.title}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', lineHeight: 1.4 }}>{item.desc}</div>
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap', paddingTop: '1rem', borderTop: '1px solid var(--color-border-subtle)' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-text-secondary)' }}>Quản lý IP thủ công:</span>
            <input type="text" className="ctrl-input" aria-label="Địa chỉ IP" placeholder="Nhập địa chỉ IPv4 hoặc IPv6..." style={{ width: 230, maxWidth: '100%' }} value={ip} onChange={event => setIp(event.target.value)} translate="no" />
            <select className="ctrl-input" aria-label="Hành động với IP" value={action} onChange={event => setAction(event.target.value)}>
              <option value="blacklist_ip">⛔ Cấm vĩnh viễn (Blacklist)</option>
              <option value="jail_ip">Tạm khóa 30 phút (Jail)</option>
              <option value="whitelist_ip">Tin cậy (Whitelist)</option>
              <option value="unjail_ip">Mở khóa (Unjail)</option>
              <option value="unblacklist_ip">Xóa cấm vĩnh viễn (Unblacklist)</option>
            </select>
            <input type="text" className="ctrl-input" aria-label="Lý do xử lý" placeholder="Lý do xử lý..." style={{ width: 180, maxWidth: '100%' }} value={reason} onChange={event => setReason(event.target.value)} />
            <button type="button" onClick={applyIpAction} disabled={busy} className="btn-act" style={{ background: 'var(--color-primary)', color: 'var(--color-on-primary)', borderColor: 'var(--color-primary)', padding: '0.45rem 1rem' }}>Áp dụng</button>
            <button type="button" disabled={busy} className="btn-act" style={{ background: 'var(--color-surface-hover)', color: 'var(--color-danger)', borderColor: 'var(--color-border)', marginLeft: 'auto' }}
              onClick={() => { if (confirm(t('Bạn có chắc chắn muốn giải phóng toàn bộ IP đang bị tạm khóa (Active Jails)?'))) void send({ action: 'clear_jails' }); }}>
              Giải phóng toàn bộ IP đang giam
            </button>
          </div>
        </div>
      </div>

      <div className="admin-grid-2">
        <div className="panel-box">
          <div className="panel-hdr">
            <h3><span>🚨</span> Nhật Ký Tấn Công Trực Tiếp (Live Threat Stream)</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-success)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span className="live-dot" style={{ width: 6, height: 6 }} /> Tự động cập nhật 3s
            </span>
          </div>
          <div className="panel-bdy" style={{ padding: 0, maxHeight: 480, overflow: 'auto' }}>
            <table className="admin-tbl">
              <thead><tr><th style={{ width: 75 }}>Thời gian</th><th style={{ width: 120 }}>IP Nguồn</th><th>Hành vi vi phạm</th><th>Đích đến</th><th style={{ width: 100 }}>User-Agent</th></tr></thead>
              <tbody>
                {!report ? <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--color-text-dim)', padding: '2rem' }}>{stats.error ? 'Không tải được nhật ký phòng thủ.' : 'Đang tải nhật ký phòng thủ...'}</td></tr>
                  : !report.recentAttacks.length ? <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--color-text-dim)', padding: '2rem' }}>Chưa phát hiện hành vi tấn công nào. Hệ thống ổn định!</td></tr>
                    : report.recentAttacks.slice(0, 30).map(attack => {
                      const [badge, label] = attackLabel(attack.type);
                      return (
                        <tr key={attack.id}>
                          <td style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{attack.timestamp ? new Date(attack.timestamp).toLocaleTimeString() : 'Vừa xong'}</td>
                          <td><span className="code-badge" translate="no">{attack.ip}</span></td>
                          <td><span className={`badge-v ${badge}`}>{label}</span></td>
                          <td style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={attack.path} translate="no">{attack.path || '/'}</td>
                          <td style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)' }} title={attack.userAgent} translate="no">{(attack.userAgent || 'Unknown').slice(0, 32)}</td>
                        </tr>
                      );
                    })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel-box">
          <div className="panel-hdr">
            <h3><span><Icon name="lock" /> </span> Danh Sách IP Bị Phong Tỏa &amp; Cấm Truy Cập</h3>
            <span className="nav-badge" style={{ background: '#ef4444', color: '#fff' }}>{`${blocked} IP`}</span>
          </div>
          <div className="panel-bdy" style={{ padding: 0, maxHeight: 480, overflow: 'auto' }}>
            <table className="admin-tbl">
              <thead><tr><th>Địa chỉ IP</th><th>Phân loại</th><th>Lý do phong tỏa</th><th>Còn lại</th><th style={{ textAlign: 'right' }}>Thao tác</th></tr></thead>
              <tbody>
                {!blocked ? <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--color-text-dim)', padding: '2rem' }}>Không có IP nào đang bị phong tỏa. Hệ thống an toàn!</td></tr> : (
                  <>
                    {blacklist.map(address => (
                      <BlockedRow key={`b-${address}`} ip={address} permanent reason="Quản trị viên chặn thủ công" remaining="Vô hạn" busy={busy}
                        onRelease={() => send({ action: 'unblacklist_ip', ip: address }, false)} />
                    ))}
                    {jails.map(jail => (
                      <BlockedRow key={`j-${jail.ip}`} ip={jail.ip} reason={jail.reason || 'Vượt quá ngưỡng lưu lượng'} remaining={`${jail.remainingSec}s`} busy={busy}
                        onRelease={() => send({ action: 'unjail_ip', ip: jail.ip }, false)} />
                    ))}
                  </>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="panel-box" style={{ marginTop: '1.5rem' }}>
        <div className="panel-hdr"><h3><Icon name="shield" /> Kiến Trúc Lá Chắn Phòng Thủ Toàn Diện (CodeProOJ Security Engine)</h3></div>
        <div className="panel-bdy" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
          {[
            ['var(--color-primary)', '1. Chống Tấn Công DoS / DDoS (L7)', 'Sử dụng thuật toán Sliding Window Rate Limiter với độ trễ siêu thấp (<0.1ms). Kiểm soát tần suất truy cập riêng biệt cho Web UI, API và Submit code.'],
            ['var(--color-accent)', '2. Chống IP Giả & Injection Header', 'Kiểm tra nghiêm ngặt định dạng IPv4/IPv6 chuẩn RFC 791/4291. Tự động từ chối ngay lập tức các request có chèn ký tự lạ, SQL injection hoặc mạo danh Proxy Header.'],
            ['var(--color-accent)', '3. Triệt Tiêu Bot & Scanner Tự Động', 'Nhận diện và lập tức chặn đứng công cụ dò quét lỗ hổng: sqlmap, nikto, acunetix, gobuster, dirbuster, python-requests scrapers.'],
            ['var(--color-warning)', '4. Bẫy Thăm Dò Khai Thác (Honeypot)', 'Bất kỳ địa chỉ IP nào cố tình truy cập các đường dẫn nhạy cảm như /.env, /wp-login.php, /.git, /actuator sẽ bị đưa ngay vào Jail giam giữ.'],
          ].map(([color, title, text]) => (
            <div key={title} style={{ background: 'var(--color-bg)', padding: '1rem', borderRadius: 10, border: '1px solid var(--color-border-subtle)' }}>
              <div style={{ fontWeight: 700, color, marginBottom: '0.4rem' }}>{title}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>{text}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function BlockedRow({ ip, permanent = false, reason, remaining, busy, onRelease }: {
  ip: string; permanent?: boolean; reason: string; remaining: string; busy: boolean; onRelease: () => void;
}) {
  return (
    <tr>
      <td><span className="code-badge" style={{ color: 'var(--color-danger)' }} translate="no">{ip}</span></td>
      <td><span className={`badge-v ${permanent ? 'badge-attack-ddos' : 'badge-attack-probe'}`}>{permanent ? 'BLACKLIST (Vĩnh viễn)' : 'AUTO-JAIL (Tạm khóa)'}</span></td>
      <td style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }} translate="no">{reason}</td>
      <td style={{ fontWeight: 700, color: 'var(--color-warning)', fontSize: '0.82rem' }}>{remaining}</td>
      <td style={{ textAlign: 'right' }}>
        <button type="button" onClick={onRelease} disabled={busy} className="btn-act" style={{ background: 'rgba(16,185,129,0.15)', color: 'var(--color-success)', borderColor: 'rgba(16,185,129,0.3)' }}>Mở khóa</button>
      </td>
    </tr>
  );
}

export default function SecurityCenter() {
  return <AdminLayout active="/admin/security"><Security /></AdminLayout>;
}
