import { useEffect, useState } from "react";
import ItemForm from "./components/ItemForm.jsx";
import ItemList from "./components/ItemList.jsx";
import { createItem, deleteItem, getItems, updateItem } from "./api.js";

export default function App() {
  const [items, setItems] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadItems() {
    try {
      setLoading(true);
      const data = await getItems();
      setItems(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  async function handleSubmit(payload) {
    try {
      if (editingItem) {
        await updateItem(editingItem.id, payload);
        setEditingItem(null);
      } else {
        await createItem(payload);
      }
      await loadItems();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await deleteItem(id);
      await loadItems();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="app">
      <header>
        <h1>CRUD Starter</h1>
        <p>React + FastAPI + MySQL</p>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <ItemForm
        editingItem={editingItem}
        onSubmit={handleSubmit}
        onCancel={() => setEditingItem(null)}
      />

      {loading ? (
        <p>Loading...</p>
      ) : (
        <ItemList items={items} onEdit={setEditingItem} onDelete={handleDelete} />
      )}
    </div>
  );
}
