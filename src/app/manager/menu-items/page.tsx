"use client";

import { useState, useEffect } from "react";
import { cleanErrorMessage } from "@/lib/error-formatter";
import ImageUpload from "@/components/ImageUpload";
import { Coffee, Plus, Pencil, Trash2 } from "lucide-react";

export default function MenuItemsPage() {
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState<{
    name: string;
    description: string;
    price: string;
    imageUrl: string | null;
  }>({ name: "", description: "", price: "", imageUrl: null });

  const [editingItem, setEditingItem] = useState<any>(null);
  const [editForm, setEditForm] = useState<{
    name: string;
    description: string;
    price: string;
    status: string;
    imageUrl: string | null;
  }>({ name: "", description: "", price: "", status: "Available", imageUrl: null });

  const [toast, setToast] = useState<{ message: string; type: "error" | "success" } | null>(null);

  const showToast = (message: string, type: "error" | "success" = "error") => {
    const formatted = type === "error" ? cleanErrorMessage(message) : message;
    setToast({ message: formatted, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchMenuItems = async () => {
    const res = await fetch("/api/cafe/products");
    if (res.ok) setMenuItems(await res.json());
    setLoading(false);
  };

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/cafe/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(createForm),
    });
    if (res.ok) {
      showToast("Menu item created successfully!", "success");
      setShowCreateModal(false);
      setCreateForm({ name: "", description: "", price: "", imageUrl: null });
      fetchMenuItems();
    } else {
      showToast("Failed to create menu item");
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    const res = await fetch(`/api/cafe/menu-items/${editingItem.ProductID}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    });
    if (res.ok) {
      showToast("Menu item updated successfully!", "success");
      setEditingItem(null);
      fetchMenuItems();
    } else {
      showToast("Failed to update menu item");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this menu item?")) return;
    const res = await fetch(`/api/cafe/menu-items/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      showToast("Menu item deleted successfully!", "success");
      fetchMenuItems();
    } else {
      showToast("Failed to delete menu item");
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="relative">
      {toast && (
        <div
          className={`fixed top-4 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-[8px] shadow-xl z-50 text-white font-bold transition-all duration-300 max-w-[90vw] sm:max-w-md break-words min-w-0 [overflow-wrap:anywhere] [word-break:break-word] ${
            toast.type === "success" ? "bg-green-600" : "bg-red-500"
          }`}
        >
          {toast.message}
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 sm:mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-gray-900">Menu Items</h1>
          <p className="text-text-muted text-sm mt-0.5">Manage food, beverages, and pricing for Sifra Café</p>
        </div>
        <button
          onClick={() => {
            setCreateForm({ name: "", description: "", price: "", imageUrl: null });
            setShowCreateModal(true);
          }}
          className="w-full sm:w-auto bg-primary-dark text-white px-5 py-2.5 rounded-[6px] font-semibold hover:opacity-90 transition-opacity min-h-[44px] flex items-center justify-center gap-1.5 text-sm shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add Menu Item</span>
        </button>
      </div>

      <div className="bg-white rounded-[12px] shadow-sm border border-border-color overflow-hidden">
        {/* Desktop Table */}
        <table className="min-w-full divide-y divide-gray-200 hidden md:table">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Item</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Price</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {menuItems.map((item) => (
              <tr key={item.ProductID} className="hover:bg-gray-50/60 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-[8px] bg-gradient-to-br from-amber-50 to-orange-50 border border-border-color/60 shrink-0 overflow-hidden flex items-center justify-center">
                      {item.ImageUrl ? (
                        <img src={item.ImageUrl} alt={item.ProductName} className="w-full h-full object-cover" />
                      ) : (
                        <Coffee className="w-5 h-5 text-accent-gold opacity-40" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-gray-900">{item.ProductName}</div>
                      {item.Description && (
                        <div className="text-xs text-text-muted truncate max-w-xs">{item.Description}</div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-primary-dark">{item.SellingPrice} ETB</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className="badge text-[11px] px-2.5 py-0.5 rounded-full"
                    style={
                      item.Status === "Available"
                        ? { background: "#E2F0D9", color: "#385723" }
                        : { background: "#FCE4D6", color: "#C65911" }
                    }
                  >
                    {item.Status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                  <button
                    onClick={() => {
                      setEditingItem(item);
                      setEditForm({
                        name: item.ProductName,
                        description: item.Description || "",
                        price: item.SellingPrice.toString(),
                        status: item.Status,
                        imageUrl: item.ImageUrl || null,
                      });
                    }}
                    className="text-primary-dark hover:text-accent-gold font-bold bg-primary-light/60 px-3 py-1.5 rounded-[6px] text-xs transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(item.ProductID)}
                    className="text-red-600 hover:text-red-800 font-bold bg-red-50 border border-red-200 px-3 py-1.5 rounded-[6px] text-xs transition-colors"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {menuItems.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-sm text-gray-500">
                  No menu items found.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Mobile Cards View */}
        <div className="md:hidden divide-y divide-gray-200">
          {menuItems.map((item) => (
            <div key={item.ProductID} className="p-4 space-y-3">
              <div className="flex gap-3 items-start">
                <div className="w-16 h-16 rounded-[8px] bg-gradient-to-br from-amber-50 to-orange-50 border border-border-color/60 shrink-0 overflow-hidden flex items-center justify-center">
                  {item.ImageUrl ? (
                    <img src={item.ImageUrl} alt={item.ProductName} className="w-full h-full object-cover" />
                  ) : (
                    <Coffee className="w-6 h-6 text-accent-gold opacity-40" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-base text-gray-900 break-words">{item.ProductName}</span>
                    <span
                      className="badge text-[10px] px-2 py-0.5 rounded-full shrink-0"
                      style={
                        item.Status === "Available"
                          ? { background: "#E2F0D9", color: "#385723" }
                          : { background: "#FCE4D6", color: "#C65911" }
                      }
                    >
                      {item.Status}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-accent-gold mt-0.5">
                    {item.SellingPrice} ETB
                  </div>
                  {item.Description && (
                    <p className="text-xs text-gray-600 line-clamp-2 mt-1">{item.Description}</p>
                  )}
                </div>
              </div>

              <div className="flex gap-2 pt-1 border-t border-border-color/60">
                <button
                  onClick={() => {
                    setEditingItem(item);
                    setEditForm({
                      name: item.ProductName,
                      description: item.Description || "",
                      price: item.SellingPrice.toString(),
                      status: item.Status,
                      imageUrl: item.ImageUrl || null,
                    });
                  }}
                  className="flex-1 min-h-[40px] flex items-center justify-center gap-1.5 text-xs font-bold rounded-[6px] border border-border-color bg-white text-primary-dark hover:bg-gray-50 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5 text-accent-gold" /> Edit Item
                </button>
                <button
                  onClick={() => handleDelete(item.ProductID)}
                  className="flex-1 min-h-[40px] flex items-center justify-center gap-1.5 text-xs font-bold rounded-[6px] border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
          {menuItems.length === 0 && (
            <div className="p-8 text-center text-sm text-gray-500">
              No menu items found.
            </div>
          )}
        </div>
      </div>

      {/* Add Menu Item Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white p-5 sm:p-7 rounded-[12px] shadow-xl w-full max-w-sm sm:max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl sm:text-2xl font-bold mb-4 font-serif text-primary-dark">Add Menu Item</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-primary-dark mb-1">Item Name</label>
                <input
                  type="text"
                  required
                  value={createForm.name}
                  onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                  className="w-full p-2.5 border border-border-color rounded-[8px] text-sm focus:ring-1 focus:ring-accent-gold focus:border-accent-gold outline-none"
                  placeholder="e.g. Ethiopian Specialty Macchiato"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-primary-dark mb-1">Description</label>
                <textarea
                  rows={2}
                  value={createForm.description}
                  onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                  className="w-full p-2.5 border border-border-color rounded-[8px] text-sm focus:ring-1 focus:ring-accent-gold focus:border-accent-gold outline-none"
                  placeholder="Freshly brewed espresso with layered steamed milk..."
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-primary-dark mb-1">Price (ETB)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={createForm.price}
                  onChange={(e) => setCreateForm({ ...createForm, price: e.target.value })}
                  className="w-full p-2.5 border border-border-color rounded-[8px] text-sm focus:ring-1 focus:ring-accent-gold focus:border-accent-gold outline-none"
                  placeholder="85"
                />
              </div>

              {/* Menu Item Image Upload — 1:1 Aspect Ratio */}
              <div className="pt-1">
                <ImageUpload
                  value={createForm.imageUrl}
                  onChange={(url) => setCreateForm({ ...createForm, imageUrl: url })}
                  folder="menu"
                  aspectRatio="1/1"
                  label="Menu Item Image (1:1 Square)"
                  helperText="Upload a square photo of this café item (JPEG, PNG, WebP up to 5MB)"
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-2.5 text-gray-600 font-bold border border-border-color rounded-[6px] hover:bg-gray-50 text-sm min-h-[44px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-primary-dark text-white font-bold rounded-[6px] hover:opacity-90 transition-opacity text-sm min-h-[44px] shadow-sm"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Menu Item Modal */}
      {editingItem && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white p-5 sm:p-7 rounded-[12px] shadow-xl w-full max-w-sm sm:max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl sm:text-2xl font-bold mb-4 font-serif text-primary-dark">Edit Menu Item</h3>
            <form onSubmit={handleEdit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-primary-dark mb-1">Item Name</label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full p-2.5 border border-border-color rounded-[8px] text-sm focus:ring-1 focus:ring-accent-gold focus:border-accent-gold outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-primary-dark mb-1">Description</label>
                <textarea
                  rows={2}
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  className="w-full p-2.5 border border-border-color rounded-[8px] text-sm focus:ring-1 focus:ring-accent-gold focus:border-accent-gold outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-primary-dark mb-1">Price (ETB)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={editForm.price}
                  onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                  className="w-full p-2.5 border border-border-color rounded-[8px] text-sm focus:ring-1 focus:ring-accent-gold focus:border-accent-gold outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-primary-dark mb-1">Status</label>
                <select
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                  className="w-full p-2.5 border border-border-color rounded-[8px] text-sm bg-white focus:ring-1 focus:ring-accent-gold focus:border-accent-gold outline-none"
                >
                  <option value="Available">Available</option>
                  <option value="Unavailable">Unavailable</option>
                </select>
              </div>

              {/* Menu Item Image Upload — 1:1 Aspect Ratio */}
              <div className="pt-1">
                <ImageUpload
                  value={editForm.imageUrl}
                  onChange={(url) => setEditForm({ ...editForm, imageUrl: url })}
                  folder="menu"
                  aspectRatio="1/1"
                  label="Menu Item Image (1:1 Square)"
                  helperText="Upload or replace square photo (JPEG, PNG, WebP up to 5MB)"
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="flex-1 py-2.5 text-gray-600 font-bold border border-border-color rounded-[6px] hover:bg-gray-50 text-sm min-h-[44px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-primary-dark text-white font-bold rounded-[6px] hover:opacity-90 transition-opacity text-sm min-h-[44px] shadow-sm"
                >
                  Update Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
