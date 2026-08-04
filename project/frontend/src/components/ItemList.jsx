export default function ItemList({ items, onEdit, onDelete }) {
  if (items.length === 0) {
    return <p className="empty-state">No items yet. Add one above to get started.</p>;
  }

  return (
    <ul className="item-list">
      {items.map((item) => (
        <li key={item.id} className="item-row">
          <div>
            <strong>{item.name}</strong>
            {item.description && <p>{item.description}</p>}
          </div>
          <div className="item-actions">
            <button onClick={() => onEdit(item)}>Edit</button>
            <button className="danger" onClick={() => onDelete(item.id)}>
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
