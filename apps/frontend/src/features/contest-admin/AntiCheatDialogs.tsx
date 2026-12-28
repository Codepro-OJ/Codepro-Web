import { useEffect, useRef, useState, type ReactNode } from 'react';
import { api, useApi } from '@/lib/api';
import { acApi, errorText } from './model';

export interface AcCase {
  id: number; status: string; score: number; algorithm_version: string; problem: string;
  submission_a: number; submission_b: number; user_a_id: number; user_b_id: number;
  user_a: string; user_b: string; created_at: string;
}
export interface AcAppeal { id: number; case_id: number; appellant: string; reason: string; status: string; decision: string }

interface Evidence {
  case: AcCase; evidence: { common_fingerprints?: number }; source_a: string; source_b: string; source_unchanged: boolean;
}

/** Native modal <dialog> styled by anti-cheat.css; Escape and × both call onClose. */
function Dialog({ className, labelledBy, onClose, children }: { className: string; labelledBy: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current!.showModal();
  }, []);
  return (
    <dialog ref={ref} className={className} aria-labelledby={labelledBy} onClose={onClose} onCancel={event => { event.preventDefault(); onClose(); }}>
      {children}
    </dialog>
  );
}

type Notify = (message: string, kind?: 'error' | 'success') => void;

/** Evidence of one case, then the reviewer's decision and, once confirmed, a penalty. Every step needs a written reason. */
export function EvidenceDialog({ contestKey, caseId, notify, onDone, onClose }: {
  contestKey: string; caseId: number; notify: Notify; onDone: () => void; onClose: () => void;
}) {
  const evidence = useApi<Evidence>(acApi(contestKey, `/cases/${caseId}/evidence`));
  const [reason, setReason] = useState('');
  const [penaltyUser, setPenaltyUser] = useState('');
  const [kind, setKind] = useState('WARNING');
  const [busy, setBusy] = useState(false);
  const data = evidence.data;
  const info = data?.case;

  // A case that cannot be opened closes the dialog and reports why, like the legacy page.
  const failed = evidence.error;
  useEffect(() => { if (failed) { notify(failed.message, 'error'); onClose(); } }, [failed]);

  async function post(path: string, body: object, minimumMessage: string, success: string) {
    if (reason.trim().length < 10) return notify(minimumMessage, 'error');
    setBusy(true);
    try {
      await api(acApi(contestKey, `/cases/${caseId}${path}`), { method: 'POST', body: { ...body, reason: reason.trim() } });
      notify(success, 'success');
      onClose();
      onDone();
    } catch (error) {
      notify(errorText(error), 'error');
    } finally {
      setBusy(false);
    }
  }

  const decide = (action: 'confirm' | 'dismiss') =>
    post(`/${action}`, {}, 'Hãy ghi lý do ít nhất 10 ký tự.', 'Đã ghi quyết định và nhật ký kiểm toán.');
  const penalize = () => post('/penalties', { kind, user_id: Number(penaltyUser || info!.user_a_id) },
    'Hãy ghi lý do xử lý ít nhất 10 ký tự.', 'Đã ghi quyết định xử lý. Thí sinh có quyền khiếu nại.');

  const canDecide = info && ['OPEN', 'UNDER_REVIEW'].includes(info.status);
  return (
    <Dialog className="ac-dialog" labelledBy="acEvidenceTitle" onClose={onClose}>
      <div className="ac-dialog-head">
        <h2 id="acEvidenceTitle">{info ? `Hồ sơ #${info.id} · ${info.problem} · ${info.score.toFixed(2)}%` : 'Bằng chứng mã nguồn'}</h2>
        <button type="button" aria-label="Đóng" onClick={onClose}>×</button>
      </div>
      {!data || !info ? <div className="ac-evidence-meta" role="status">Đang tải bằng chứng...</div> : (
        <>
          <div className="ac-evidence-meta">
            {`Thuật toán ${info.algorithm_version}; fingerprint chung: ${data.evidence?.common_fingerprints ?? '—'}. ${data.source_unchanged ? 'Mã nguồn khớp bản đã quét.' : 'Mã nguồn đã thay đổi; cần quét lại.'}`}
          </div>
          <div className="ac-code-grid">
            <div><h3 translate="no">{`${info.user_a} · bài nộp #${info.submission_a}`}</h3><pre translate="no">{data.source_a}</pre></div>
            <div><h3 translate="no">{`${info.user_b} · bài nộp #${info.submission_b}`}</h3><pre translate="no">{data.source_b}</pre></div>
          </div>
          <div className="ac-decision">
            <label htmlFor="acDecisionReason">Lý do quyết định</label>
            <textarea id="acDecisionReason" rows={3} maxLength={4000} placeholder="Ghi rõ bằng chứng và căn cứ theo quy chế..." value={reason} onChange={e => setReason(e.target.value)} />
            {canDecide && (
              <div className="ac-actions">
                <button type="button" className="ca-btn ca-btn-primary" disabled={busy} onClick={() => decide('confirm')}>Xác nhận nghi vấn</button>
                <button type="button" className="ca-btn ca-btn-secondary" disabled={busy} onClick={() => decide('dismiss')}>Bác bỏ</button>
              </div>
            )}
          </div>
          {info.status === 'CONFIRMED' && (
            <div className="ac-decision">
              <h3>Xử lý sau khi xác nhận</h3>
              <div className="ac-actions">
                <select aria-label="Thí sinh bị xử lý" value={penaltyUser || String(info.user_a_id)} onChange={e => setPenaltyUser(e.target.value)}>
                  <option value={info.user_a_id}>{info.user_a}</option>
                  <option value={info.user_b_id}>{info.user_b}</option>
                </select>
                <select aria-label="Hình thức xử lý" value={kind} onChange={e => setKind(e.target.value)}>
                  <option value="WARNING">Cảnh cáo</option>
                  <option value="DISQUALIFY">Loại khỏi kỳ thi</option>
                </select>
                <button type="button" className="ca-btn ca-btn-primary" disabled={busy} onClick={penalize}>Ghi quyết định xử lý</button>
              </div>
              <p>Quyết định được ghi vào nhật ký; thí sinh có quyền khiếu nại.</p>
            </div>
          )}
        </>
      )}
    </Dialog>
  );
}

export function AppealDialog({ contestKey, appeal, notify, onDone, onClose }: {
  contestKey: string; appeal: AcAppeal; notify: Notify; onDone: () => void; onClose: () => void;
}) {
  const [explanation, setExplanation] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);

  async function resolve(decision: 'UPHELD' | 'REJECTED') {
    if (explanation.trim().length < 10) {
      field.current!.setCustomValidity('Cần giải thích ít nhất 10 ký tự.');
      field.current!.reportValidity();
      return;
    }
    setBusy(true);
    try {
      const result = await api<{ manual_reinstatement_required?: boolean }>(acApi(contestKey, `/appeals/${appeal.id}/resolve`), {
        method: 'POST', body: { decision, explanation: explanation.trim() },
      });
      notify(result.manual_reinstatement_required
        ? 'Đã chấp nhận kháng nghị. Hãy khôi phục tư cách thi đấu trong mục Thí sinh sau khi kiểm tra các quyết định khác.'
        : 'Đã xử lý kháng nghị.', 'success');
      onClose();
      onDone();
    } catch (failure) {
      setError(errorText(failure));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog className="ac-dialog ac-appeal-dialog" labelledBy="acAppealTitle" onClose={onClose}>
      <div className="ac-dialog-head">
        <h2 id="acAppealTitle">{`Kháng nghị #${appeal.id} · hồ sơ #${appeal.case_id}`}</h2>
        <button type="button" aria-label="Đóng" onClick={onClose}>×</button>
      </div>
      <div className="ac-decision">
        <p translate="no">{`${appeal.appellant}: ${appeal.reason}`}</p>
        <label htmlFor="acAppealExplanation">Giải thích quyết định</label>
        <textarea ref={field} id="acAppealExplanation" rows={5} minLength={10} maxLength={4000} placeholder="Nêu căn cứ xem xét và lý do chấp nhận hoặc bác bỏ..."
          value={explanation} onChange={e => { e.target.setCustomValidity(''); setExplanation(e.target.value); }} />
        <p className="ac-inline-error" role="alert">{error}</p>
        <div className="ac-actions">
          <button type="button" className="ca-btn ca-btn-primary" disabled={busy} onClick={() => resolve('UPHELD')}>Chấp nhận</button>
          <button type="button" className="ca-btn ca-btn-secondary" disabled={busy} onClick={() => resolve('REJECTED')}>Bác bỏ</button>
        </div>
        <p>Người ban hành quyết định xử lý không thể tự xét kháng nghị này.</p>
      </div>
    </Dialog>
  );
}
