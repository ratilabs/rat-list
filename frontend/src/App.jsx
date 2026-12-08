import { useState, useEffect } from 'react';

  

function App() {
    const [item, setItem] = useState('');
    const [items, setItems] = useState([]);


    useEffect(() => {
    fetch('/api/items')
      .then(response => response.json())
      .then(data => setItems(data.items));
    }, []);


    async function addItem() {
    if (!item.trim()) return;

    const response = await fetch('/api/items', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name: item.trim() })
    });

    if (!response.ok) return;

    const newItem = await response.json();

    setItems(previous => [...previous, newItem]);
    setItem('');
    }


    async function toggleItem(item) {
        const response = await fetch(`/api/items/${item.id}`, {
        method: 'PATCH',
        headers: {
         'Content-Type': 'application/json'
        },
        body: JSON.stringify({ checked: !item.checked })
        });

        if (!response.ok) return;

        const updatedItem = await response.json();

        setItems(previous => previous.map(
        existing => existing.id === updatedItem.id
            ? updatedItem
            : existing
        ));
    }

    async function deleteItem(id) {
        const response = await fetch(`/api/items/${id}`, {
        method: 'DELETE'
        });

        if (!response.ok) return;

        setItems(previous => previous.filter(
        item => item.id !== id
        ));
    }

    return (
        <main>
            <h1>RatList</h1>

            <input
                value={item}
                onChange={e => setItem(e.target.value)}
                placeholder="Shopping item"
            />

            <button onClick={addItem}>Add</button>

            <ul>
                {items.map(item => (
                    <li key={item.id}>
                    <label>
                    <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => toggleItem(item)}
                    />
                    {item.name}
                    </label>
                    <button onClick={() => deleteItem(item.id)}>
                        Delete
                    </button>
                </li>
                ))}
            </ul>
        </main>
    );
}

export default App;
