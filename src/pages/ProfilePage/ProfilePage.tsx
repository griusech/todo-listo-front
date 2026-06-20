import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { User, Save, Mail, Phone, Camera, Loader, Heart, Store, ArrowRight } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { updateProfile, api, getFavoriteBusinesses } from "../../api";
import { Button, Input } from "../../components/ui";
import { getUserInitial } from "../../components/Header/utils";
import { toMockBusiness } from "../../components/BusinessDirectory/businessDirectory.types";
import type { BusinessFromAPI } from "../../components/BusinessDirectory/businessDirectory.types";
import type { MockBusiness } from "../../data/mockBusinesses";
import styles from "./ProfilePage.module.css";

const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading, refreshProfile } = useAuth();
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [phone, setPhone] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [favorites, setFavorites] = useState<MockBusiness[]>([]);
  const [favsLoading, setFavsLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/iniciar-sesion?redirect=/mi-perfil", { replace: true });
      return;
    }
    if (user) {
      setName(user.name);
      setSurname(user.surname ?? "");
      setPhone(user.phone ?? "");
      setAvatar(user.avatar ?? null);
    }
  }, [user?.id, user?.name, user?.surname, user?.phone, user?.avatar, authLoading, navigate]);

  /* Cargar favoritos */
  useEffect(() => {
    if (!user) return;
    setFavsLoading(true);
    getFavoriteBusinesses()
      .then((data: BusinessFromAPI[]) => setFavorites(data.map(toMockBusiness)))
      .catch(() => {})
      .finally(() => setFavsLoading(false));
  }, [user]);

  if (authLoading || !user) return null;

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

      const result = await api.uploadImage(dataUrl, 'avatar');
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
      const data = await updateProfile({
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
      await refreshProfile();
    } catch {
      setError("Error de conexión. Intentá de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Mi perfil</h1>
        <p className={styles.subtitle}>Tus datos personales</p>

        {/* Avatar */}
        <div className={styles.avatar_section}>
          <div className={styles.avatar_wrap}>
            {avatar ? (
              <img src={avatar} alt="Avatar" className={styles.avatar_img} />
            ) : (
              <span className={styles.avatar_letter}>
                {getUserInitial(user)}
              </span>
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
          <Input
            label="Email"
            icon={<Mail size={18} />}
            value={user.email}
            readOnly
          />

          <Input
            label="Teléfono"
            icon={<Phone size={18} />}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Tu teléfono"
            type="tel"
          />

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

          {error && <p className={styles.error}>{error}</p>}
          {success && <p className={styles.success}>{success}</p>}

          <Button variant="primary" size="lg" type="submit" loading={saving} loadingText="Guardando...">
            <Save size={18} />
            Guardar cambios
          </Button>
        </form>
      </div>

      {/* Favoritos */}
      <div className={styles.favs_section}>
        <h2 className={styles.favs_title}>
          <Heart size={20} fill="var(--color-primary)" stroke="var(--color-primary)" />
          Mis favoritos
        </h2>

        {favsLoading ? (
          <div className={styles.favs_loading}>
            <Loader size={18} className={styles.avatar_spinner} />
            <span>Cargando favoritos...</span>
          </div>
        ) : favorites.length === 0 ? (
          <p className={styles.favs_empty}>
            Todavía no tenés comercios favoritos.
            Explorá el{" "}
            <a href="/directorio" className={styles.favs_link}>directorio</a>
            {" "}y agregá tus preferidos con el corazón.
          </p>
        ) : (
          <div className={styles.favs_grid}>
            {favorites.map((biz) => (
              <div
                key={biz.id}
                className={styles.fav_card}
                onClick={() => navigate(`/directorio?slug=${biz.slug}`)}
              >
                {biz.image ? (
                  <img src={biz.image} alt={biz.name} className={styles.fav_card_img} />
                ) : (
                  <div className={styles.fav_card_fallback}>
                    <Store size={20} />
                  </div>
                )}
                <div className={styles.fav_card_info}>
                  <span className={styles.fav_card_name}>{biz.name}</span>
                  <span className={styles.fav_card_meta}>
                    {biz.neighborhood || biz.address}
                  </span>
                </div>
                <ArrowRight size={16} className={styles.fav_card_arrow} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
