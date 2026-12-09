import { useState, useEffect } from 'react';


function App() {
    
    const [item, setItem] = useState('');
    const [items, setItems] = useState([]);
    const [amount, setAmount] = useState('');
    const [note, setNote] = useState('');
    const [store, setStore] = useState('');
    const [history, setHistory] = useState([]);

    useEffect(() => {
    fetch('/api/items')
      .then(response => response.json())
      .then(data => {
        setItems(data.items);
        setHistory(data.history);
      });
  }, []);


    async function addItem() {
    if (!item.trim()) return;

    const response = await fetch('/api/items', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: item.trim(),
        amount: amount.trim(),
        note: note.trim(),
        store: store
      })
    });

    if (!response.ok) return;

    const newItem = await response.json();

    setItems(previous => [...previous, newItem]);
    
    setHistory(previous => {
      if (previous.some(
        name => name.toLowerCase() === newItem.name.toLowerCase()
      )) {
        return previous;
      }

      return [...previous, newItem.name];
    });

    setItem('');
    setAmount('');
    setNote('');
    setStore('');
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
                list="product-history"
            />

            <datalist id="product-history">
                {history.map(name => (
                <option key={name} value={name} />
                ))}
            </datalist>

            <input
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="Amount (optional)"
            />

            <input
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="Note (optional)"
            />

            <select
                value={store}
                onChange={e => setStore(e.target.value)}
            >
                <option value="">Any store</option>
                <option value="HEB">HEB</option>
                <option value="Sams">Sam's</option>
            </select>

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
                    {item.amount && ` — ${item.amount}`}
                    {item.note && ` (${item.note})`}
                    {item.store && ` [${item.store}]`}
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
