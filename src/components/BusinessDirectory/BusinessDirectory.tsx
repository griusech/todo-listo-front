import { useCallback } from "react";
import { useBusinessDirectory } from "./hook/useBusinessDirectory";
import { LoadingState } from "./LoadingState/LoadingState";
import { FilterBar } from "./FilterBar/FilterBar";
import { BusinessCard } from "./BusinessCard/BusinessCard";
import { ResultsInfo } from "./ResultsInfo/ResultsInfo";
import { NoResults } from "./NoResults/NoResults";
import BusinessDetail from "./BusinessDetail";
import OrderModal from "../OrderModal/OrderModal";
import styles from "./BusinessDirectory.module.css";

const BusinessDirectory = () => {
  const {
    loading,
    favoriteIds,
    selectedBusiness,
    selectedMenuItem,
    modalQty,
    searchTerm,
    selectedCategory,
    cart,
    showCart,
    cartTotal,
    showOrderModal,
    cartToken,
    mpOrderResult,
    isAuthenticated,
    filteredBusinesses,
    categoryCounts,
    setSearchTerm,
    setSelectedCategory,
    setShowCart,
    setModalQty,
    setShowOrderModal,
    selectBusiness,
    closeBusiness,
    openItemModal,
    closeItemModal,
    addToCartFromModal,
    updateQuantity,
    removeFromCart,
    handlePlaceOrder,
    handleOrderSuccess,
    toggleFavorite,
  } = useBusinessDirectory();

  const toggleCart = useCallback(() => setShowCart((prev) => !prev), [setShowCart]);
  const clearCategory = useCallback(() => setSelectedCategory(null), [setSelectedCategory]);
  const clearFilters = useCallback(() => {
    setSearchTerm("");
    setSelectedCategory(null);
  }, [setSearchTerm, setSelectedCategory]);
  const closeOrderModal = useCallback(() => setShowOrderModal(false), [setShowOrderModal]);

  if (loading) return <LoadingState />;

  return (
    <>
      {selectedBusiness ? (
        <BusinessDetail
          business={selectedBusiness}
          cart={cart}
          cartTotal={cartTotal}
          showCart={showCart}
          selectedMenuItem={selectedMenuItem}
          modalQty={modalQty}
          onClose={closeBusiness}
          onOpenItem={openItemModal}
          onCloseItem={closeItemModal}
          onQuantityChange={setModalQty}
          isAuthenticated={isAuthenticated}
          onAddFromModal={addToCartFromModal}
          onToggleCart={toggleCart}
          onUpdateQuantity={updateQuantity}
          onRemove={removeFromCart}
          onPlaceOrder={handlePlaceOrder}
        />
      ) : (
        <div className={styles.directory}>
          <FilterBar
            searchTerm={searchTerm}
            selectedCategory={selectedCategory}
            categoryCounts={categoryCounts}
            onSearchChange={setSearchTerm}
            onCategoryChange={setSelectedCategory}
            isAuthenticated={isAuthenticated}
          />

          <ResultsInfo
            count={filteredBusinesses.length}
            hasFilter={!!selectedCategory}
            onClear={clearCategory}
          />

          {filteredBusinesses.length > 0 ? (
            <div className={styles.businesses_grid}>
              {filteredBusinesses.map((business) => (
                <BusinessCard
                  key={business.id}
                  business={business}
                  isFavorited={favoriteIds.has(business.id)}
                  onToggleFavorite={isAuthenticated ? toggleFavorite : undefined}
                  onSelect={selectBusiness}
                />
              ))}
            </div>
          ) : (
            <NoResults
              hasFilters={!!(searchTerm || selectedCategory)}
              onClear={clearFilters}
            />
          )}
        </div>
      )}

      {(showOrderModal || mpOrderResult) && selectedBusiness?.slug && (
        <OrderModal
          businessSlug={selectedBusiness.slug}
          hasMp={selectedBusiness.has_mp || false}
          deliveryModes={selectedBusiness.deliveryModes || ["retiro"]}
          items={JSON.stringify(
            cart.map((c) => ({
              name: c.item.name,
              price: c.item.price,
              quantity: c.quantity,
            })),
          )}
          total={String(cartTotal)}
          cartToken={cartToken}
          onClose={closeOrderModal}
          onSuccess={handleOrderSuccess}
          orderResult={mpOrderResult}
        />
      )}
    </>
  );
};

export default BusinessDirectory;
