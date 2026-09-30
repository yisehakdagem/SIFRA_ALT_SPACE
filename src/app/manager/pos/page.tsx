"use client";

import { useState, useEffect } from "react";
import { cleanErrorMessage } from "@/lib/error-formatter";

export default function CafePOSPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [tabs, setTabs] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [mobileView, setMobileView] = useState<"tabs" | "menu" | "cart">("menu");

  // Checkout states
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutMethod, setCheckoutMethod] = useState<"Cash" | "Chapa">(
    "Cash",
  );
  const [qrCodeData, setQrCodeData] = useState<string | null>(null);
  const [pendingTxRef, setPendingTxRef] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  // Elegant UI States
  const [showNewTabModal, setShowNewTabModal] = useState(false);
  const [newTabName, setNewTabName] = useState("");
  const [toast, setToast] = useState<{
    message: string;
    type: "error" | "success";
  } | null>(null);

  const showToastMessage = (
    message: string,
    type: "error" | "success" = "error",
  ) => {
    const formatted = type === "error" ? cleanErrorMessage(message) : message;
    setToast({ message: formatted, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = async () => {
    const [pRes, tRes] = await Promise.all([
      fetch("/api/cafe/products"),
      fetch("/api/cafe/orders/pending"),
    ]);
    if (pRes.ok) setProducts(await pRes.json());
    if (tRes.ok) setTabs(await tRes.json());
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateTabSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTabName.trim()) return;

    const res = await fetch("/api/cafe/orders/pending", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderName: newTabName }),
    });

    if (res.ok) {
      const newTab = await res.json();
      setTabs([...tabs, newTab]);
      setActiveTab(newTab);
      setShowNewTabModal(false);
      setNewTabName("");
      setMobileView("menu");
      showToastMessage("Tab created successfully!", "success");
    } else {
      showToastMessage("Failed to create tab.");
    }
  };

  const syncTabItems = async (tab: any, items: any[]) => {
    const updatedTab = {
      ...tab,
      OrderItems: items.map((i) => ({
        ProductID: i.ProductID,
        Quantity: i.quantity,
        Product: { ...i },
      })),
    };

    setTabs(tabs.map((t) => (t.OrderID === tab.OrderID ? updatedTab : t)));
    setActiveTab(updatedTab);

    await fetch(`/api/cafe/orders/${tab.OrderID}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((i) => ({
          productId: i.ProductID,
          quantity: i.quantity,
          unitPrice: i.SellingPrice,
        })),
      }),
    });
  };

  const addToTab = (product: any) => {
    if (!activeTab)
      return showToastMessage("Please select or create a tab first!");

    const currentItems = activeTab.OrderItems || [];
    let newItems = [];

    const existing = currentItems.find(
      (i: any) => i.ProductID === product.ProductID,
    );
    if (existing) {
      newItems = currentItems.map((i: any) =>
        i.ProductID === product.ProductID
          ? { ...i.Product, quantity: i.Quantity + 1 }
          : { ...i.Product, quantity: i.Quantity },
      );
    } else {
      newItems = currentItems.map((i: any) => ({
        ...i.Product,
        quantity: i.Quantity,
      }));
      newItems.push({ ...product, quantity: 1 });
    }

    syncTabItems(activeTab, newItems);
  };

  const removeFromTab = (productId: string) => {
    if (!activeTab) return;
    const currentItems = activeTab.OrderItems || [];
    const newItems = currentItems
      .filter((i: any) => i.ProductID !== productId)
      .map((i: any) => ({ ...i.Product, quantity: i.Quantity }));
    syncTabItems(activeTab, newItems);
  };

  const handleCheckoutInit = () => {
    if (!activeTab || (activeTab.OrderItems || []).length === 0) return;
    setShowCheckout(true);
    setCheckoutMethod("Cash");
    setQrCodeData(null);
  };

  const processPayment = async () => {
    if (checkoutMethod === "Chapa") {
      const amount = calculateTotal(activeTab);
      const res = await fetch("/api/chapa/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount,
          email: "cafecustomer@sifra.et", // Chapa requires an email
          firstName: "Cafe",
          lastName: "Customer",
          title: `Order ${activeTab.OrderID}`,
          description: `Payment for order ${activeTab.OrderID}`,
          returnUrl: window.location.href,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setQrCodeData(
          `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(data.checkout_url)}`,
        );
        setPendingTxRef(data.tx_ref);
      } else {
        const errorData = await res.json();
        showToastMessage(
          errorData.error || "Failed to initialize Chapa payment.",
        );
      }
      return;
    }
    await finalizeCheckout("Cash");
  };

  const verifyChapaPayment = async () => {
    if (!pendingTxRef) return;
    setVerifying(true);
    const res = await fetch(`/api/chapa/verify?tx_ref=${pendingTxRef}`);
    const data = await res.json();
    setVerifying(false);

    if (data.success) {
      await finalizeCheckout("Chapa", pendingTxRef);
    } else {
      showToastMessage(data.message || "Payment not verified yet.");
    }
  };

  const finalizeCheckout = async (method: string, txRef?: string) => {
    const res = await fetch("/api/cafe/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: activeTab.OrderID,
        paymentMethod: method,
        txRef,
      }),
    });

    if (res.ok) {
      showToastMessage("Order Paid Successfully!", "success");
      setShowCheckout(false);
      setActiveTab(null);
      fetchData();
    } else {
      showToastMessage("Failed to complete order.");
    }
  };

  const calculateTotal = (tab: any) => {
    if (!tab || !tab.OrderItems) return 0;
    return tab.OrderItems.reduce(
      (acc: number, item: any) =>
        acc + item.Quantity * item.Product.SellingPrice,
      0,
    );
  };

  if (loading) return <div className="p-4 text-text-muted">Loading POS...</div>;

  return (
    <div className="flex flex-col lg:flex-row min-h-0 lg:h-[calc(100vh-6rem)] gap-4 lg:gap-6 lg:overflow-hidden relative">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed lg:absolute top-4 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-lg shadow-xl z-50 text-white font-bold transition-all duration-300 max-w-[90vw] sm:max-w-md break-words min-w-0 [overflow-wrap:anywhere] [word-break:break-word] ${toast.type === "success" ? "bg-green-600" : "bg-red-500"}`}
        >
          {toast.message}
        </div>
      )}

      {/* Mobile View Switcher (Orders / Menu / Cart) */}
      <div className="lg:hidden flex items-center bg-white p-1 rounded-xl border border-gray-200 shadow-xs shrink-0">
        <button
          onClick={() => setMobileView("tabs")}
          className={`flex-1 py-2.5 px-2 text-xs font-bold rounded-lg transition-all text-center min-h-[44px] flex items-center justify-center ${mobileView === "tabs" ? "bg-olive text-white shadow-xs" : "text-gray-600 hover:bg-gray-100"}`}
        >
          Orders ({tabs.length})
        </button>
        <button
          onClick={() => setMobileView("menu")}
          className={`flex-1 py-2.5 px-2 text-xs font-bold rounded-lg transition-all text-center min-h-[44px] flex items-center justify-center ${mobileView === "menu" ? "bg-olive text-white shadow-xs" : "text-gray-600 hover:bg-gray-100"}`}
        >
          Menu ({products.length})
        </button>
        <button
          onClick={() => setMobileView("cart")}
          className={`flex-1 py-2.5 px-2 text-xs font-bold rounded-lg transition-all text-center min-h-[44px] flex items-center justify-center gap-1 ${mobileView === "cart" ? "bg-olive text-white shadow-xs" : "text-gray-600 hover:bg-gray-100"}`}
        >
          <span>Cart ({activeTab?.OrderItems?.length || 0})</span>
          {activeTab && calculateTotal(activeTab) > 0 && (
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${mobileView === "cart" ? "bg-white/20 text-white" : "bg-gold/20 text-olive"} font-bold`}>
              {calculateTotal(activeTab)} ETB
            </span>
          )}
        </button>
      </div>

      {/* Left Column: Tabs */}
      <div className={`${mobileView === "tabs" ? "flex" : "hidden"} lg:flex w-full lg:w-64 bg-white p-4 rounded-lg shadow flex-col shrink-0`}>
        <button
          onClick={() => setShowNewTabModal(true)}
          className="w-full min-h-[44px] bg-olive text-white py-3 rounded-lg font-bold hover:bg-olive-dark mb-4 transition-colors"
        >
          + New Order
        </button>
        <div className="flex-1 overflow-y-auto space-y-2 max-h-[60vh] lg:max-h-none">
          {tabs.map((tab) => (
            <button
              key={tab.OrderID}
              onClick={() => {
                setActiveTab(tab);
                setMobileView("menu");
              }}
              className={`w-full text-left p-4 rounded-lg transition-colors border min-h-[56px] ${activeTab?.OrderID === tab.OrderID ? "bg-gold-light/20 border-gold shadow-sm" : "border-gray-100 hover:bg-gray-50"}`}
            >
              <div className="font-bold text-gray-900">
                {tab.OrderName || "Unknown Order"}
              </div>
              <div className="text-sm text-gray-500 mt-1">
                {calculateTotal(tab)} ETB • {tab.OrderItems?.length || 0} items
              </div>
            </button>
          ))}
          {tabs.length === 0 && (
            <p className="text-gray-400 text-center mt-4 text-sm">No active orders</p>
          )}
        </div>
      </div>

      {/* Middle: Products Grid */}
      <div className={`${mobileView === "menu" ? "flex" : "hidden"} lg:flex flex-1 bg-white p-4 sm:p-6 rounded-lg shadow flex-col overflow-y-auto`}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4 sm:mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Menu Items</h2>
          {activeTab ? (
            <div className="flex items-center gap-2">
              <span className="bg-olive/10 text-olive text-xs sm:text-sm px-3 py-1 rounded-full font-bold">
                Editing: {activeTab.OrderName}
              </span>
              <button
                onClick={() => setMobileView("cart")}
                className="lg:hidden text-xs bg-gold text-olive font-bold px-3 py-1 rounded-full"
              >
                View Cart ({activeTab.OrderItems?.length || 0})
              </button>
            </div>
          ) : (
            <span className="text-xs text-text-muted bg-gray-100 px-3 py-1 rounded-full">
              No order selected — tap below to start
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-3 gap-3 sm:gap-4 flex-1">
          {products.map((p) => (
            <button
              key={p.ProductID}
              onClick={() => addToTab(p)}
              className="p-3 sm:p-4 border rounded-xl text-left transition-all hover:border-gold hover:shadow-md cursor-pointer min-h-[76px] flex flex-col justify-between active:scale-[0.98] bg-white"
            >
              <div className="font-bold text-sm sm:text-base text-gray-900 line-clamp-2">
                {p.ProductName}
              </div>
              <div className="text-gray-500 text-xs sm:text-sm mt-1 font-semibold text-accent-gold">
                {p.SellingPrice} ETB
              </div>
            </button>
          ))}
        </div>

        {/* Mobile Sticky Order Bar on Menu View */}
        {activeTab && (
          <div className="lg:hidden sticky bottom-0 bg-primary-dark text-white p-3 rounded-xl mt-4 shadow-lg flex items-center justify-between z-10">
            <div>
              <p className="text-xs text-white/70 font-medium">Order: {activeTab.OrderName}</p>
              <p className="font-bold text-accent-gold text-sm">{calculateTotal(activeTab)} ETB ({activeTab.OrderItems?.length || 0} items)</p>
            </div>
            <button
              onClick={() => setMobileView("cart")}
              className="bg-accent-gold text-primary-dark font-bold text-xs px-4 py-2 rounded-lg hover:opacity-90 active:scale-95 transition-all"
            >
              Checkout Cart →
            </button>
          </div>
        )}
      </div>

      {/* Right Column: Current Tab / Order Cart */}
      <div className={`${mobileView === "cart" ? "flex" : "hidden"} lg:flex w-full lg:w-80 bg-white p-4 sm:p-6 rounded-lg shadow flex-col relative shrink-0`}>
        <div className="flex items-center justify-between border-b pb-2 mb-4">
          <h2 className="text-lg sm:text-xl font-bold">
            {activeTab ? `Order: ${activeTab.OrderName}` : "No Order Selected"}
          </h2>
          {activeTab && (
            <button
              onClick={() => setMobileView("menu")}
              className="lg:hidden text-xs text-accent-gold font-bold hover:underline"
            >
              + Add More Items
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto space-y-3 sm:space-y-4 max-h-[50vh] lg:max-h-none">
          {!activeTab ? (
            <div className="text-gray-400 text-center py-10 text-sm">
              <p className="mb-3">Select an order from the list or create a new order.</p>
              <button
                onClick={() => {
                  setMobileView("tabs");
                  setShowNewTabModal(true);
                }}
                className="lg:hidden bg-olive text-white px-4 py-2 rounded-lg font-bold text-xs"
              >
                + Create New Order
              </button>
            </div>
          ) : (activeTab.OrderItems || []).length === 0 ? (
            <div className="text-gray-400 text-center py-10 text-sm">
              <p className="mb-3">Order is empty. Add items from the menu.</p>
              <button
                onClick={() => setMobileView("menu")}
                className="lg:hidden bg-olive text-white px-4 py-2 rounded-lg font-bold text-xs"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            activeTab.OrderItems.map((item: any, index: number) => (
              <div
                key={item.OrderItemID ?? `${item.ProductID}-${index}`}
                className="flex justify-between items-center border-b pb-2 text-sm"
              >
                <div className="min-w-0 pr-2">
                  <div className="font-semibold text-gray-900 truncate">
                    {item.Product.ProductName}
                  </div>
                  <div className="text-xs text-gray-500">
                    {item.Product.SellingPrice} ETB × {item.Quantity}
                  </div>
                </div>
                <div className="font-bold text-gray-900 flex items-center gap-3 shrink-0">
                  <span>{item.Product.SellingPrice * item.Quantity} ETB</span>
                  <button
                    onClick={() => removeFromTab(item.ProductID)}
                    className="text-red-500 hover:text-red-700 font-bold bg-red-50 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                    aria-label={`Remove ${item.Product.ProductName}`}
                  >
                    ×
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="pt-4 border-t mt-4">
          <div className="flex justify-between items-center text-lg sm:text-xl font-bold mb-4 sm:mb-6">
            <span>Total:</span>
            <span className="text-accent-gold">{calculateTotal(activeTab)} ETB</span>
          </div>
          <button
            onClick={handleCheckoutInit}
            disabled={!activeTab || (activeTab.OrderItems || []).length === 0}
            className="w-full bg-olive text-white py-3.5 sm:py-4 rounded-xl font-bold text-base sm:text-lg hover:bg-olive-dark disabled:opacity-50 transition-colors shadow-sm"
          >
            Checkout Order
          </button>
        </div>

        {/* Checkout Overlay Modal */}
        {showCheckout && (
          <div className="fixed inset-0 lg:absolute lg:inset-0 bg-white/98 z-50 lg:z-10 flex flex-col p-4 sm:p-6 lg:rounded-lg border border-gray-200 overflow-y-auto">
            <h3 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-center">
              Complete Payment
            </h3>

            <div className="flex gap-2 mb-6">
              <button
                onClick={() => {
                  setCheckoutMethod("Cash");
                  setQrCodeData(null);
                }}
                className={`flex-1 py-3 rounded-lg font-bold border-2 transition-all min-h-[44px] ${checkoutMethod === "Cash" ? "border-olive bg-olive/10 text-olive" : "border-gray-200 text-gray-500"}`}
              >
                Cash
              </button>
              <button
                onClick={() => setCheckoutMethod("Chapa")}
                className={`flex-1 py-3 rounded-lg font-bold border-2 transition-all min-h-[44px] ${checkoutMethod === "Chapa" ? "border-olive bg-olive/10 text-olive" : "border-gray-200 text-gray-500"}`}
              >
                Chapa (Digital)
              </button>
            </div>

            {checkoutMethod === "Chapa" ? (
              <div className="flex-1 flex flex-col items-center justify-center py-4">
                {!qrCodeData ? (
                  <button
                    onClick={processPayment}
                    className="bg-[#00A859] text-white px-6 py-3.5 rounded-lg font-bold shadow-md hover:bg-[#008f4c] min-h-[44px] text-sm sm:text-base"
                  >
                    Generate Chapa Link
                  </button>
                ) : (
                  <div className="text-center w-full max-w-xs mx-auto">
                    <p className="font-bold text-gray-900 mb-4">
                      Customer: Scan to Pay
                    </p>
                    <img
                      src={qrCodeData}
                      alt="Chapa QR"
                      className="mx-auto border p-2 rounded-xl shadow-sm mb-6 max-w-[200px] w-full"
                    />
                    <button
                      onClick={verifyChapaPayment}
                      disabled={verifying}
                      className="w-full bg-olive text-white py-3.5 rounded-lg font-bold disabled:opacity-50 min-h-[44px]"
                    >
                      {verifying ? "Verifying..." : "Verify Payment"}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex-1 flex flex-col justify-end py-4">
                <button
                  onClick={processPayment}
                  className="w-full bg-olive text-white py-3.5 sm:py-4 rounded-xl font-bold text-base sm:text-lg min-h-[44px]"
                >
                  Confirm Cash Received
                </button>
              </div>
            )}

            <button
              onClick={() => setShowCheckout(false)}
              className="mt-4 w-full py-3 text-gray-500 font-bold hover:bg-gray-50 rounded-lg min-h-[44px]"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* New Tab Modal */}
      {showNewTabModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 sm:p-8 rounded-xl shadow-xl w-full max-w-sm">
            <h3 className="text-xl sm:text-2xl font-bold mb-4 font-serif text-olive">
              Create New Order
            </h3>
            <form onSubmit={handleCreateTabSubmit}>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Customer or Table Name
                </label>
                <input
                  type="text"
                  autoFocus
                  required
                  value={newTabName}
                  onChange={(e) => setNewTabName(e.target.value)}
                  placeholder="e.g. Table 4"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-olive focus:border-olive text-sm"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowNewTabModal(false)}
                  className="flex-1 py-3 text-gray-600 font-bold border border-gray-200 rounded-lg hover:bg-gray-50 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-olive text-white font-bold rounded-lg hover:bg-olive-dark text-sm"
                >
                  Create Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
