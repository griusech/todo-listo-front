import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { User, Save, Mail, Phone, Camera, Loader, Lock, ArrowLeft } from "lucide-react";
import {
  getBusinessProfile,
  updateBusinessProfile,
  api,
} from "../../api";
import { Button, Input } from "../../components/ui";
import { PasswordChangeModal } from "./components/PasswordChangeModal";
import styles from "./BusinessProfilePage.module.css";

const BusinessProfilePage = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [phone, setPhone] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [pwModalOpen, setPwModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!slug) {
      navigate("/gestionar", { replace: true });
      return;
    }

    (async () => {
      try {
        const res = await getBusinessProfile();
        if (res.owner) {
          setName(res.owner.name || "");
          setSurname(res.owner.surname || "");
          setPhone(res.owner.phone || "");
          setAvatar(res.owner.avatar || null);
          setEmail(res.owner.email || "");
        }
      } catch {
        setError("Error al cargar el perfil");
      } finally {
        setLoading(false);
      }
    })();
  }, [slug, navigate]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setError("La imagen es muy grande. Máximo 10MB.");
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Formato no soportado. Usá JPG, PNG o WebP.");
      return;
    }

    setUploading(true);
    setError("");

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const result = await api.uploadImage(dataUrl, "avatar");
      if (result.error) {
        setError(result.error);
        return;
      }
      setAvatar(result.url!);
    } catch {
      setError("Error al subir la imagen.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("El nombre es obligatorio");
      return;
    }

    setSaving(true);
    try {
      const data = await updateBusinessProfile({
        name: name.trim(),
        surname: surname.trim(),
        phone: phone.trim(),
        avatar: avatar ?? "",
      });
      if (data.error) {
        setError(data.error);
        return;
      }
      setSuccess("Datos actualizados correctamente");
    } catch {
      setError("Error de conexión. Intentá de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <p className={styles.status_text}>Cargando perfil...</p>
        </div>
      </div>
    );
  }

  const avatarInitial = (name || "C")[0].toUpperCase();

  return (
    <div className={styles.container}>
      <div className={styles.top_bar}>
        <button className={styles.back_btn} onClick={() => navigate(`/gestionar/${slug}`)}>
          <ArrowLeft size={18} />
          Volver
        </button>
      </div>

      <div className={styles.card}>
        <h1 className={styles.title}>Mi perfil</h1>
        <p className={styles.subtitle}>Tus datos como comerciante</p>

        {/* Avatar */}
        <div className={styles.avatar_section}>
          <div className={styles.avatar_wrap}>
            {avatar ? (
              <img src={avatar} alt="Avatar" className={styles.avatar_img} />
            ) : (
              <span className={styles.avatar_letter}>{avatarInitial}</span>
            )}
            {uploading && (
              <div className={styles.avatar_uploading}>
                <Loader size={20} className={styles.avatar_spinner} />
              </div>
            )}
          </div>
          <button
            type="button"
            className={styles.avatar_btn}
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            <Camera size={16} />
            {avatar ? "Cambiar foto" : "Agregar foto"}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className={styles.avatar_input}
            onChange={handleAvatarChange}
          />
          {avatar && !uploading && (
            <button
              type="button"
              className={styles.avatar_remove}
              onClick={() => setAvatar(null)}
            >
              Eliminar
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.email_display}>
            <span className={styles.email_label}>
              <Mail size={16} />
              Email
            </span>
            <span className={styles.email_value}>{email}</span>
          </div>

          <Input
            label="Nombre"
            icon={<User size={18} />}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tu nombre"
            required
          />

          <Input
            label="Apellido"
            icon={<User size={18} />}
            value={surname}
            onChange={(e) => setSurname(e.target.value)}
            placeholder="Tu apellido"
          />

          <Input
            label="Teléfono"
            icon={<Phone size={18} />}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Tu teléfono"
            type="tel"
          />

          {error && <p className={styles.error}>{error}</p>}
          {success && <p className={styles.success}>{success}</p>}

          <Button variant="primary" size="lg" type="submit" loading={saving} loadingText="Guardando...">
            <Save size={18} />
            Guardar cambios
          </Button>
        </form>

        <div className={styles.pw_divider} />

        <button
          type="button"
          className={styles.pw_trigger}
          onClick={() => setPwModalOpen(true)}
        >
          <div className={styles.pw_trigger_icon}>
            <Lock size={16} />
          </div>
          <div className={styles.pw_trigger_text}>
            <span className={styles.pw_trigger_label}>Cambiar contraseña</span>
            <span className={styles.pw_trigger_hint}>Actualizá tu clave de acceso</span>
          </div>
        </button>
      </div>

      <PasswordChangeModal
        open={pwModalOpen}
        email={email}
        onClose={() => setPwModalOpen(false)}
      />
    </div>
  );
};

export default BusinessProfilePage;
