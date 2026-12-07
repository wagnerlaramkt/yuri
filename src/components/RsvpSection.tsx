import { useRef, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, RefreshCw, Send, UserCheck } from 'lucide-react';
import { EVENT_CONFIG } from '../config/event';
import { isSupabaseConfigured, submitRsvp } from '../lib/supabase';

const STORAGE_KEY = 'yuri_aniver_rsvp_v1';

interface SavedRsvp {
  id: string;
  fullName: string;
  attending: boolean;
  companions: number;
  childrenCount: number;
}

function formatAttendanceSummary(attending: boolean, companions: number, childrenCount: number) {
  if (!attending) return 'Não poderá comparecer';
  const parts: string[] = [];
  if (companions > 0) parts.push(`${companions} acompanhante(s)`);
  if (childrenCount > 0) parts.push(`${childrenCount} criança(s) até 12 anos`);
  return parts.length > 0 ? `Confirmado + ${parts.join(' e ')}` : 'Confirmado';
}

export function RsvpSection() {
  const { rsvp } = EVENT_CONFIG;

  const [fullName, setFullName] = useState('');
  const [attending, setAttending] = useState<'yes' | 'no' | ''>('');
  const [companions, setCompanions] = useState(0);
  const [childrenCount, setChildrenCount] = useState(0);

  const [nameTouched, setNameTouched] = useState(false);
  const [attendanceError, setAttendanceError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [savedRsvp, setSavedRsvp] = useState<SavedRsvp | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedRsvp>;
        if (parsed?.fullName) {
          return {
            id: parsed.id ?? '',
            fullName: parsed.fullName,
            attending: Boolean(parsed.attending),
            companions: typeof parsed.companions === 'number' ? parsed.companions : 0,
            childrenCount: typeof parsed.childrenCount === 'number' ? parsed.childrenCount : 0,
          };
        }
      }
    } catch {
      // Ignore invalid localStorage state
    }
    return null;
  });
  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const [duplicatePrompt, setDuplicatePrompt] = useState<SavedRsvp | null>(null);
  const [submittedState, setSubmittedState] = useState<{
    attending: boolean;
    wasUpdate: boolean;
  } | null>(null);

  const nameInputRef = useRef<HTMLInputElement>(null);

  const persistLocalRsvp = (record: SavedRsvp) => {
    setSavedRsvp(record);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage quota errors
    }
  };

  const startUpdateFromSaved = (target: SavedRsvp) => {
    setFullName(target.fullName);
    setAttending(target.attending ? 'yes' : 'no');
    setCompanions(target.attending ? target.companions : 0);
    setChildrenCount(target.attending ? target.childrenCount : 0);
    setIsEditingExisting(true);
    setSubmittedState(null);
    setDuplicatePrompt(null);
    setErrorMessage('');
    setAttendanceError('');
    setTimeout(() => nameInputRef.current?.focus(), 0);
  };

  const executeSubmit = async (confirmUpdate: boolean) => {
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const result = await submitRsvp({
        fullName: fullName.trim(),
        attending: attending === 'yes',
        companions: attending === 'yes' ? companions : 0,
        childrenCount: attending === 'yes' ? childrenCount : 0,
        confirmUpdate,
      });

      if (result.status === 'exists') {
        setDuplicatePrompt({
          id: result.id,
          fullName: result.full_name,
          attending: result.attending,
          companions: result.companions,
          childrenCount: result.children_count ?? 0,
        });
        return;
      }

      const nextRecord: SavedRsvp = {
        id: result.id,
        fullName: result.full_name,
        attending: result.attending,
        companions: result.companions,
        childrenCount: result.children_count ?? 0,
      };
      persistLocalRsvp(nextRecord);
      setDuplicatePrompt(null);
      setIsEditingExisting(false);
      setSubmittedState({
        attending: result.attending,
        wasUpdate: result.status === 'updated',
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Erro ao enviar sua confirmação. Tente novamente.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setNameTouched(true);
    setErrorMessage('');

    const trimmedName = fullName.trim();
    if (trimmedName.length < 2) {
      nameInputRef.current?.focus();
      return;
    }

    if (attending === '') {
      setAttendanceError('Selecione se você poderá comparecer.');
      return;
    }

    setAttendanceError('');
    await executeSubmit(isEditingExisting);
  };

  const isNameInvalid = nameTouched && fullName.trim().length < 2;

  return (
    <section id="rsvp" className="section" aria-labelledby="rsvp-title">
      <div className="container">
        <div className="section__header">
          <span className="section__kicker">Confirmação de Presença</span>
          <h2 id="rsvp-title" className="section__title">
            {rsvp.sectionTitle}
          </h2>
          <p className="section__subtitle">{rsvp.subtitle}</p>
        </div>

        <div className="rsvp-box">
          {!isSupabaseConfigured ? (
            <div className="alert alert--warning" role="status" style={{ marginBottom: '1.25rem' }}>
              <strong>Configuração pendente:</strong> Adicione{' '}
              <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_ANON_KEY</code> no arquivo{' '}
              <code>.env</code> e execute <code>supabase/schema.sql</code> para ativar o envio.
            </div>
          ) : null}

          {submittedState ? (
            <div
              className={`alert ${submittedState.attending ? 'alert--success' : 'alert--info'}`}
              role="status"
              aria-live="polite"
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
                <CheckCircle2 size={22} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                <div>
                  <strong style={{ display: 'block', marginBottom: '0.25rem' }}>
                    {submittedState.wasUpdate ? 'Resposta atualizada!' : 'Resposta registrada!'}
                  </strong>
                  <span>
                    {submittedState.attending
                      ? rsvp.successAttendingMessage
                      : rsvp.successNotAttendingMessage}
                  </span>
                </div>
              </div>

              {savedRsvp ? (
                <div className="alert__actions">
                  <button
                    type="button"
                    className="btn btn--outline"
                    onClick={() => startUpdateFromSaved(savedRsvp)}
                  >
                    <RefreshCw size={16} aria-hidden="true" />
                    Atualizar minha resposta
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <>
              {savedRsvp && !isEditingExisting ? (
                <div className="alert alert--info" style={{ marginBottom: '1.35rem' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
                    <UserCheck size={20} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                    <div>
                      Já recebemos uma resposta sua como <strong>{savedRsvp.fullName}</strong> (
                      {formatAttendanceSummary(
                        savedRsvp.attending,
                        savedRsvp.companions,
                        savedRsvp.childrenCount
                      )}
                      ).
                    </div>
                  </div>
                  <div className="alert__actions">
                    <button
                      type="button"
                      className="btn btn--outline"
                      onClick={() => startUpdateFromSaved(savedRsvp)}
                    >
                      <RefreshCw size={16} aria-hidden="true" />
                      Atualizar essa resposta
                    </button>
                  </div>
                </div>
              ) : null}

              <form
                className="rsvp-form"
                onSubmit={handleSubmit}
                noValidate
                aria-labelledby="rsvp-title"
              >
                <div className="field">
                  <label htmlFor="guest-name" className="field__label">
                    Nome completo do convidado <span className="field__required" aria-hidden="true">*</span>
                  </label>
                  <input
                    ref={nameInputRef}
                    id="guest-name"
                    name="full_name"
                    type="text"
                    className={`field__input ${isNameInvalid ? 'user-invalid-fallback' : ''}`}
                    placeholder="Ex.: João Silva"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (duplicatePrompt) setDuplicatePrompt(null);
                    }}
                    onBlur={() => setNameTouched(true)}
                    required
                    minLength={2}
                    maxLength={120}
                    autoComplete="name"
                    enterKeyHint="next"
                    aria-required="true"
                    aria-invalid={isNameInvalid ? 'true' : 'false'}
                    aria-describedby={isNameInvalid ? 'guest-name-error' : undefined}
                  />
                  <span id="guest-name-error" className="field__error">
                    <AlertCircle size={15} aria-hidden="true" />
                    Informe seu nome completo (mínimo 2 caracteres).
                  </span>
                </div>

                <fieldset className="attendance-fieldset">
                  <legend>
                    Você poderá comparecer? <span className="field__required" aria-hidden="true">*</span>
                  </legend>
                  <div className="attendance-options">
                    <label className="radio-card">
                      <input
                        type="radio"
                        name="attending"
                        value="yes"
                        checked={attending === 'yes'}
                        onChange={() => {
                          setAttending('yes');
                          setAttendanceError('');
                        }}
                      />
                      <span>Sim, eu vou!</span>
                    </label>

                    <label className="radio-card">
                      <input
                        type="radio"
                        name="attending"
                        value="no"
                        checked={attending === 'no'}
                        onChange={() => {
                          setAttending('no');
                          setCompanions(0);
                          setChildrenCount(0);
                          setAttendanceError('');
                        }}
                      />
                      <span>Não poderei ir</span>
                    </label>
                  </div>
                  {attendanceError ? (
                    <span className="field__error" style={{ display: 'flex', marginTop: '0.5rem' }}>
                      <AlertCircle size={15} aria-hidden="true" />
                      {attendanceError}
                    </span>
                  ) : null}
                </fieldset>

                {attending === 'yes' ? (
                  <>
                    <div className="field">
                      <label htmlFor="companions-count" className="field__label">
                        Quantidade de acompanhantes (acima de 12 anos)
                      </label>
                      <span id="companions-hint" className="field__hint">
                        Informe quantos adultos ou jovens acima de 12 anos irão com você (não precisa contar você).
                      </span>
                      <div className="companions-stepper">
                        <button
                          type="button"
                          className="stepper-btn"
                          aria-label="Diminuir acompanhantes"
                          disabled={companions <= 0}
                          onClick={() => setCompanions((c) => Math.max(0, c - 1))}
                        >
                          −
                        </button>
                        <input
                          id="companions-count"
                          name="companions"
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          className="field__input stepper-input"
                          value={companions}
                          aria-describedby="companions-hint"
                          onChange={(e) => {
                            const digits = e.target.value.replace(/\D/g, '');
                            const parsed = digits === '' ? 0 : Math.min(20, parseInt(digits, 10));
                            setCompanions(parsed);
                          }}
                        />
                        <button
                          type="button"
                          className="stepper-btn"
                          aria-label="Aumentar acompanhantes"
                          disabled={companions >= 20}
                          onClick={() => setCompanions((c) => Math.min(20, c + 1))}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="field">
                      <label htmlFor="children-count" className="field__label">
                        Quantidade de crianças (até 12 anos)
                      </label>
                      <span id="children-hint" className="field__hint">
                        Informe quantas crianças de até 12 anos irão com você.
                      </span>
                      <div className="companions-stepper">
                        <button
                          type="button"
                          className="stepper-btn"
                          aria-label="Diminuir crianças"
                          disabled={childrenCount <= 0}
                          onClick={() => setChildrenCount((c) => Math.max(0, c - 1))}
                        >
                          −
                        </button>
                        <input
                          id="children-count"
                          name="children_count"
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          className="field__input stepper-input"
                          value={childrenCount}
                          aria-describedby="children-hint"
                          onChange={(e) => {
                            const digits = e.target.value.replace(/\D/g, '');
                            const parsed = digits === '' ? 0 : Math.min(20, parseInt(digits, 10));
                            setChildrenCount(parsed);
                          }}
                        />
                        <button
                          type="button"
                          className="stepper-btn"
                          aria-label="Aumentar crianças"
                          disabled={childrenCount >= 20}
                          onClick={() => setChildrenCount((c) => Math.min(20, c + 1))}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </>
                ) : null}

                {duplicatePrompt ? (
                  <div className="alert alert--warning" role="status" aria-live="polite">
                    <div>
                      Já existe uma confirmação registrada para{' '}
                      <strong>{duplicatePrompt.fullName}</strong> (
                      {formatAttendanceSummary(
                        duplicatePrompt.attending,
                        duplicatePrompt.companions,
                        duplicatePrompt.childrenCount
                      )}
                      ). Deseja atualizar essa resposta?
                    </div>
                    <div className="alert__actions">
                      <button
                        type="button"
                        className="btn btn--primary"
                        disabled={isSubmitting}
                        onClick={() => executeSubmit(true)}
                      >
                        <RefreshCw size={16} aria-hidden="true" />
                        Sim, atualizar resposta
                      </button>
                      <button
                        type="button"
                        className="btn btn--outline"
                        disabled={isSubmitting}
                        onClick={() => setDuplicatePrompt(null)}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : null}

                {errorMessage ? (
                  <div className="alert alert--error" role="alert">
                    {errorMessage}
                  </div>
                ) : null}

                <button
                  type="submit"
                  className="btn btn--primary"
                  disabled={isSubmitting}
                  style={{ width: '100%', marginTop: '0.25rem' }}
                >
                  <Send size={18} aria-hidden="true" />
                  {isSubmitting
                    ? 'ENVIANDO...'
                    : isEditingExisting
                      ? rsvp.updateLabel
                      : rsvp.submitLabel}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

