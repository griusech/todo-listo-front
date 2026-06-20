import { useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, CheckCircle, XCircle, Package, Store, History } from "lucide-react";
import { useMyOrders } from "./hooks/useMyOrders";
import { OrderCard } from "./components/OrderCard";
import { useMpRedirect } from "../../hooks/useMpRedirect";
import styles from "./MyOrdersPage.module.css";

type Tab = "activos" | "historial" | "comercios";

const MyOrdersPage = () => {
  const [tab, setTab] = useState<Tab>("activos");
  const {
    authLoading,
    loading,
    error,
    activeOrders,
    historyOrders,
    businesses,
    refresh,
  } = useMyOrders();

  const mpStatus = useMpRedirect(refresh);

  if (authLoading) return null;

  const empty = !loading && !error && activeOrders.length === 0 && historyOrders.length === 0;

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Mis pedidos</h1>
        <p className={styles.subtitle}>Seguí el estado de tus pedidos</p>

        {mpStatus && (
          <div className={`${styles.mp_banner} ${styles[`mp_banner_${mpStatus.type}`]}`}>
            {mpStatus.type === "success" && <CheckCircle size={20} />}
            {mpStatus.type === "error" && <XCircle size={20} />}
            {mpStatus.type === "pending" && <div className={styles.mp_spinner} />}
            <span>{mpStatus.message}</span>
          </div>
        )}

        {loading && <p className={styles.loading}>Cargando pedidos...</p>}

        {error && <p className={styles.error}>{error}</p>}

        {empty && (
          <div className={styles.empty}>
            <ShoppingBag size={48} className={styles.empty_icon} />
            <h3>No tenés pedidos</h3>
            <p>Los pedidos que hagas van a aparecer acá.</p>
            <Link to="/directorio" className={styles.submit}>
              Ver comercios
            </Link>
          </div>
        )}

        {!loading && !error && !empty && (
          <>
            {/* Tabs */}
            <div className={styles.tabs}>
              <button
                className={`${styles.tab} ${tab === "activos" ? styles.tab_active : ""}`}
                onClick={() => setTab("activos")}
              >
                <Package size={16} />
                Activos
                {activeOrders.length > 0 && (
                  <span className={styles.tab_count}>{activeOrders.length}</span>
                )}
              </button>
              <button
                className={`${styles.tab} ${tab === "historial" ? styles.tab_active : ""}`}
                onClick={() => setTab("historial")}
              >
                <History size={16} />
                Historial
              </button>
              <button
                className={`${styles.tab} ${tab === "comercios" ? styles.tab_active : ""}`}
                onClick={() => setTab("comercios")}
              >
                <Store size={16} />
                Comercios
              </button>
            </div>

            {/* Tab: Activos */}
            {tab === "activos" && (
              <section className={styles.section}>
                {activeOrders.length > 0 ? (
                  <div className={styles.order_list}>
                    {activeOrders.map((o) => (
                      <OrderCard key={o.id} order={o} isHistory={false} />
                    ))}
                  </div>
                ) : (
                  <div className={styles.tab_empty}>
                    <Package size={32} className={styles.tab_empty_icon} />
                    <p>No tenés pedidos activos</p>
                  </div>
                )}
              </section>
            )}

            {/* Tab: Historial */}
            {tab === "historial" && (
              <section className={styles.section}>
                {historyOrders.length > 0 ? (
                  <div className={styles.order_list}>
                    {historyOrders.map((o) => (
                      <OrderCard key={o.id} order={o} isHistory={true} />
                    ))}
                  </div>
                ) : (
                  <div className={styles.tab_empty}>
                    <History size={32} className={styles.tab_empty_icon} />
                    <p>Todavía no tenés pedidos entregados</p>
                  </div>
                )}
              </section>
            )}

            {/* Tab: Comercios */}
            {tab === "comercios" && (
              <section className={styles.section}>
                {businesses.length > 0 ? (
                  <div className={styles.business_list}>
                    {businesses.map((b) => (
                      <div key={b.slug} className={styles.business_card}>
                        <div className={styles.business_info}>
                          <Store size={18} className={styles.business_icon} />
                          <span className={styles.business_name}>{b.name}</span>
                        </div>
                        <Link
                          to={`/directorio?slug=${b.slug}`}
                          className={styles.order_action_btn_primary}
                        >
                          Volver a pedir
                        </Link>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={styles.tab_empty}>
                    <Store size={32} className={styles.tab_empty_icon} />
                    <p>No pediste en ningún comercio todavía</p>
                  </div>
                )}
              </section>
            )}
          </>
        )}

        <div className={styles.link_box}>
          <Link to="/">Volver al inicio</Link>
        </div>
      </div>
    </div>
  );
};

export default MyOrdersPage;
