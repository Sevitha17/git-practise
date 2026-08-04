import { useEffect, useState } from "react";

export default function ItemForm({ editingItem, onSubmit, onCancel }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    setName(editingItem?.name ?? "");
    setDescription(editingItem?.description ?? "");
  }, [editingItem]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({ name: name.trim(), description: description.trim() || null });
    setName("");
    setDescription("");
  }

  return (
    <form onSubmit={handleSubmit} className="item-form">
      <h2>{editingItem ? "Edit Item" : "New Item"}</h2>
      <label>
        Name
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Item name"
          required
        />
      </label>
      <label>
        Description
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional description"
          rows={3}
        />
      </label>
      <div className="form-actions">
        <button type="submit">{editingItem ? "Save changes" : "Add item"}</button>
        {editingItem && (
          <button type="button" className="secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
