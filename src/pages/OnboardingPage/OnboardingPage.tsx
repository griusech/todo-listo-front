import { useState, useEffect, useLayoutEffect } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import styles from "../../App.module.css";
import StepIndicator from "../../components/StepIndicator/StepIndicator";
import Step1BusinessInfo from "../../components/steps/Step1BusinessInfo/Step1BusinessInfo";
import Step2DeliverySettings from "../../components/steps/Step2DeliverySettings/Step2DeliverySettings";
import Step3MenuPreview from "../../components/steps/Step3MenuPreview/Step3MenuPreview";
import Step4Confirmation from "../../components/steps/Step4Confirmation/Step4Confirmation";
import StepAccountSetup from "../../components/steps/StepAccountSetup/StepAccountSetup";
import { Button } from "../../components/ui";
import { STEPS, STEPS_WITH_ACCOUNT, INITIAL_DATA } from "../../constants";
import { useInviteToken } from "../../hooks/useInviteToken";
import { loadOnboardingData } from "../../helpers/business";
import type { OnboardingData, StepId, BusinessCategory } from "../../types";

interface LocationState {
  editSlug?: string;
  editData?: OnboardingData;
}

const OnboardingPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const navigationType = useNavigationType();
  const locationState = location.state as LocationState | null;
  const { token, tokenError, isValidating, prefill } = useInviteToken();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isAuth, setIsAuth] = useState(false);

  /* Seguridad: si entramos a /registro con datos de edición vía back/forward
     (POP), redirigimos al hub. */
  if (navigationType === "POP" && locationState?.editSlug) {
    navigate("/gestionar", { replace: true });
    return null;
  }

  const [currentStep, setCurrentStep] = useState<StepId>(1);
  const [loadingEdit, setLoadingEdit] = useState(
    !!locationState?.editSlug && !locationState?.editData,
  );
  const [data, setData] = useState<OnboardingData>(
    locationState?.editData ?? INITIAL_DATA,
  );

  // Invite flow check
  const hasToken = !!token;

  // Edit mode state
  const isEdit = !!locationState?.editSlug;
  const editSlug = locationState?.editSlug ?? null;

  // Cuando venimos del hub sin editData precargado, lo pedimos acá
  useEffect(() => {
    if (!editSlug || locationState?.editData) return;
    (async () => {
      try {
        const editData = await loadOnboardingData(editSlug);
        setData(editData);
      } catch {
        navigate("/gestionar", { replace: true });
      } finally {
        setLoadingEdit(false);
      }
    })();
    // Solo al montar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Scroll to top on step change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentStep]);

  // Precargar datos desde la solicitud de registro (/sumarme)
  useLayoutEffect(() => {
    if (!prefill) return;

    // ownerName podría venir vacío — safe guard
    const ownerRaw = prefill.ownerName?.trim() || '';
    const names = ownerRaw.split(/\s+/);
    const firstName = names[0] || '';
    const surname = names.slice(1).join(' ') || '';

    // category viene como JSON string del backend, ej: '["pizzas"]'
    let categories: BusinessCategory[] = [];
    if (prefill.category) {
      try {
        const parsed = JSON.parse(prefill.category);
        if (Array.isArray(parsed)) categories = parsed;
      } catch { /* ignora */
      }
    }

    setData((prev) => ({
      ...prev,
      accountSetup: {
        ...prev.accountSetup,
        email: prefill.email,
        name: firstName,
        surname,
      },
      businessInfo: {
        ...prev.businessInfo,
        name: prev.businessInfo.name || prefill.businessName,
        phone: prev.businessInfo.phone || prefill.phone,
        address: prev.businessInfo.address || prefill.address || '',
        neighborhood: prev.businessInfo.neighborhood || prefill.neighborhood || '',
        categories: prev.businessInfo.categories.length > 0 ? prev.businessInfo.categories : categories,
      },
    }));
  }, [prefill]);

  const maxStep = hasToken ? 5 : 4;

  const handleNext = () => {
    if (currentStep < maxStep) setCurrentStep((currentStep + 1) as StepId);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep((currentStep - 1) as StepId);
  };

  const handleComplete = () => {
    navigate("/", { replace: true });
  };

  const hasTokenInUrl = new URLSearchParams(window.location.search).has(
    "token",
  );

  // Verificar sesión de comercio (para modo autenticado sin token)
  useEffect(() => {
    if (isEdit || hasTokenInUrl) {
      setCheckingAuth(false);
      return;
    }

    (async () => {
      try {
        const res = await fetch("/api/business/auth/verify", {
          method: "POST",
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          if (data.ok && !data.hasBusiness) {
            setIsAuth(true);
          }
        }
      } catch {
        // Sin sesión — no es modo autenticado
      } finally {
        setCheckingAuth(false);
      }
    })();
  }, [isEdit, hasTokenInUrl]);

  if (checkingAuth && !hasTokenInUrl && !isEdit) {
    return (
      <main className={styles.main_container}>
        <p style={{ textAlign: "center", color: "#6b7280", padding: "3rem 0" }}>
          Verificando acceso...
        </p>
      </main>
    );
  }

  if (loadingEdit) {
    return (
      <main className={styles.main_container}>
        <p style={{ textAlign: "center", color: "#6b7280", padding: "3rem 0" }}>
          Cargando datos del comercio...
        </p>
      </main>
    );
  }

  // Guard: solo se accede con token de invitación, desde edición,
  // o con sesión activa de comercio (sin token)
  if (!isValidating && !hasTokenInUrl && !isEdit && !isAuth && !checkingAuth) {
    navigate("/", { replace: true });
    return null;
  }

  if (isValidating && hasTokenInUrl) {
    return null; // solo el header se muestra mientras valida
  }

  if (tokenError && !isEdit) {
    return (
      <main className={styles.main_container}>
        <div className={styles.error_card}>
          <h2>Link inválido</h2>
          <p>{tokenError}</p>
          <p className={styles.error_suggestion}>
            Si te pasaron este link, pedí uno nuevo al comercio local o al
            administrador.
          </p>
          <Button variant="primary" className={styles.error_btn} onClick={() => navigate("/")}>
            Volver al inicio
          </Button>
        </div>
      </main>
    );
  }

  // Mapeo de step para contenido de negocio (se desplaza si hay token)
  const businessStep = hasToken ? ((currentStep - 1) as StepId) : currentStep;

  return (
    <div className={styles.onboarding_wrapper}>
      <StepIndicator steps={hasToken ? STEPS_WITH_ACCOUNT : STEPS} currentStep={currentStep} />
      <main className={styles.main_container}>
        {editSlug && (
          <button
            type="button"
            className={styles.back_to_manage}
            onClick={() => navigate(`/gestionar/${editSlug}`)}
          >
            <ArrowLeft size={16} />
            Volver a gestión
          </button>
        )}
        <div className={styles.step_container}>
          {hasToken && currentStep === 1 && (
            <StepAccountSetup
              data={data.accountSetup}
              onChange={(accountSetup) => setData({ ...data, accountSetup })}
              onNext={handleNext}
            />
          )}
          {businessStep === 1 && (
            <Step1BusinessInfo
              data={data.businessInfo}
              onChange={(businessInfo) => setData({ ...data, businessInfo })}
              onNext={handleNext}
              onBack={handleBack}
            />
          )}
          {businessStep === 2 && (
            <Step2DeliverySettings
              data={data.deliverySettings}
              onChange={(deliverySettings) =>
                setData({ ...data, deliverySettings })
              }
              onNext={handleNext}
              onBack={handleBack}
              editSlug={editSlug}
            />
          )}
          {businessStep === 3 && (
            <Step3MenuPreview
              data={data.menuPreview}
              onChange={(menuPreview) => setData({ ...data, menuPreview })}
              onNext={handleNext}
              onBack={handleBack}
            />
          )}
          {businessStep === 4 && (
            <Step4Confirmation
              data={data}
              token={token}
              editBusinessId={editSlug}
              isAuth={isAuth}
              onEdit={(stepId: StepId) => {
                // Reajustar stepId si hay token (confirmation en token flow es step 5)
                const adjusted = hasToken ? ((stepId + 1) as StepId) : stepId;
                setCurrentStep(adjusted);
              }}
              onBack={handleBack}
              onComplete={handleComplete}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default OnboardingPage;
