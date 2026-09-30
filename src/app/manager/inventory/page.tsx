"use client";

import { useState, useEffect } from "react";
import { cleanErrorMessage } from "@/lib/error-formatter";

export default function InventoryManagementPage() {
  const [inventoryItems, setInventoryItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({ name: "", unit: "units", stock: "" });

  const [showRestockModal, setShowRestockModal] = useState<{ id: string, name: string } | null>(null);
  const [restockAmount, setRestockAmount] = useState("");

  const [toast, setToast] = useState<{ message: string, type: "error" | "success" } | null>(null);

  const showToast = (message: string, type: "error" | "success" = "error") => {
    const formatted = type === "error" ? cleanErrorMessage(message) : message;
    setToast({ message: formatted, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchInventoryItems = async () => {
    const res = await fetch("/api/cafe/inventory");
    if (res.ok) setInventoryItems(await res.json());
    setLoading(false);
  };

  useEffect(() => {
    fetchInventoryItems();
  }, []);

  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/cafe/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(createForm)
    });
    if (res.ok) {
      showToast("Inventory item created successfully!", "success");
      setShowCreateModal(false);
      setCreateForm({ name: "", unit: "units", stock: "" });
      fetchInventoryItems();
    } else {
      showToast("Failed to create inventory item");
    }
  };

  const handleRestock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showRestockModal) return;
    
    const res = await fetch(`/api/cafe/inventory/${showRestockModal.id}/restock`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: parseInt(restockAmount) })
    });
    
    if (res.ok) {
      showToast("Inventory restocked successfully!", "success");
      setShowRestockModal(null);
      setRestockAmount("");
      fetchInventoryItems();
    } else {
      showToast("Failed to restock inventory");
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="relative">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-lg shadow-xl z-50 text-white font-bold transition-all duration-300 max-w-[90vw] sm:max-w-md break-words min-w-0 [overflow-wrap:anywhere] [word-break:break-word] ${toast.type === 'success' ? 'bg-green-600' : 'bg-red-500'}`}>
          {toast.message}
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-gray-900">Inventory</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="w-full sm:w-auto bg-olive text-white px-5 py-2.5 rounded font-semibold hover:bg-olive-dark transition-colors min-h-[44px] flex items-center justify-center text-sm"
        >
          + Add Inventory Item
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        {/* Desktop Table */}
        <table className="min-w-full divide-y divide-gray-200 hidden md:table">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Item Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unit</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Current Stock</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {inventoryItems.map((item) => (
              <tr key={item.InventoryItemID}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">{item.Name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.Unit}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-3 py-1 inline-flex text-sm leading-5 font-bold rounded-full ${item.CurrentStock > 20 ? 'bg-green-100 text-green-800' : item.CurrentStock > 0 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                    {item.CurrentStock} {item.Unit}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button 
                    onClick={() => setShowRestockModal({ id: item.InventoryItemID, name: item.Name })}
                    className="text-olive hover:text-olive-dark font-bold bg-olive/10 px-3 py-1.5 rounded min-h-[32px]"
                  >
                    Restock
                  </button>
                </td>
              </tr>
            ))}
            {inventoryItems.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-sm text-gray-500">
                  No inventory items found.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Mobile Inventory Cards */}
        <div className="md:hidden divide-y divide-gray-200">
          {inventoryItems.map((item) => (
            <div key={item.InventoryItemID} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-base text-gray-900 break-words">{item.Name}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Unit: {item.Unit}</p>
                </div>
                <span className={`px-2.5 py-1 text-xs font-bold rounded-full shrink-0 ${item.CurrentStock > 20 ? 'bg-green-100 text-green-800' : item.CurrentStock > 0 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                  {item.CurrentStock} {item.Unit}
                </span>
              </div>
              <div>
                <button
                  onClick={() => setShowRestockModal({ id: item.InventoryItemID, name: item.Name })}
                  className="w-full min-h-[44px] flex items-center justify-center font-bold text-sm bg-olive/10 text-olive hover:bg-olive hover:text-white rounded-lg transition-colors py-2.5"
                >
                  Restock Item
                </button>
              </div>
            </div>
          ))}
          {inventoryItems.length === 0 && (
            <div className="p-8 text-center text-sm text-gray-500">
              No inventory items found.
            </div>
          )}
        </div>
      </div>

      {/* Create Product Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white p-5 sm:p-8 rounded-xl shadow-xl w-full max-w-sm sm:max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl sm:text-2xl font-bold mb-4 font-serif text-olive">New Inventory Item</h3>
            <form onSubmit={handleCreateItem}>
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Item Name</label>
                  <input type="text" required value={createForm.name} onChange={e => setCreateForm({...createForm, name: e.target.value})} className="w-full mt-1 p-2.5 border rounded text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Unit</label>
                  <input type="text" value={createForm.unit} onChange={e => setCreateForm({...createForm, unit: e.target.value})} className="w-full mt-1 p-2.5 border rounded text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Initial Stock</label>
                  <input type="number" required value={createForm.stock} onChange={e => setCreateForm({...createForm, stock: e.target.value})} className="w-full mt-1 p-2.5 border rounded text-sm" />
                </div>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowCreateModal(false)} className="flex-1 py-2.5 text-gray-600 font-bold border rounded hover:bg-gray-50 text-sm min-h-[44px]">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-olive text-white font-bold rounded hover:bg-olive-dark text-sm min-h-[44px]">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Restock Modal */}
      {showRestockModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white p-5 sm:p-8 rounded-xl shadow-xl w-full max-w-sm sm:max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl sm:text-2xl font-bold mb-2 font-serif text-olive">Restock Inventory</h3>
            <p className="text-gray-600 mb-4 font-bold text-sm sm:text-base">{showRestockModal.name}</p>
            <form onSubmit={handleRestock}>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount to Add</label>
                <input 
                  type="number" 
                  min="1"
                  required
                  value={restockAmount} 
                  onChange={e => setRestockAmount(e.target.value)} 
                  className="w-full p-2.5 border rounded focus:ring-olive text-sm" 
                />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowRestockModal(null)} className="flex-1 py-2.5 text-gray-600 font-bold border rounded hover:bg-gray-50 text-sm min-h-[44px]">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-olive text-white font-bold rounded hover:bg-olive-dark text-sm min-h-[44px]">Restock</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
