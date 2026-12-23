import { useState, useEffect } from 'react';


function App() {
    
    const [item, setItem] = useState('');
    const [items, setItems] = useState([]);
    const [amount, setAmount] = useState('');
    const [note, setNote] = useState('');
    const [store, setStore] = useState('');
    const [history, setHistory] = useState([]);
    const [authenticated, setAuthenticated] = useState(null);
    const [code, setCode] = useState('');
    const [loginError, setLoginError] = useState('');

    async function loadItems() {
        const response = await fetch('/api/items');

        if (response.status === 401) {
            setAuthenticated(false);
            return;
        }

        if (!response.ok) return;

        const data = await response.json();

        setItems(data.items);
        setHistory(data.history);
        setAuthenticated(true);
    }

    useEffect(() => {
        loadItems();
    }, []);


    async function login(e) {
        e.preventDefault();
        setLoginError('');

        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ code })
        });

        if (!response.ok) {
            setLoginError('Invalid access code');
            return;
        }

        setCode('');
        await loadItems();
    }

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


    if (authenticated === null) {
        return <main className="app">Loading...</main>;
    }

    if (!authenticated) {
        return (
            <main className="app">
                <header className="app-header">
                    <h1>RatList</h1>
                    <p>Real problems. Simple solutions.</p>
                </header>

                <form className="add-card" onSubmit={login}>
                    <h2>Access code</h2>

                    <input
                        type="password"
                        inputMode="numeric"
                        value={code}
                        onChange={e => setCode(e.target.value)}
                        placeholder="Enter access code"
                        required
                    />

                    {loginError && <p>{loginError}</p>}

                    <button className="add-button" type="submit">
                        Unlock
                    </button>
                </form>
            </main>
        );
    }    
    return (
    <main className="app">
      <header className="app-header">
        <h1>RatList</h1>
        <p>Real problems. Simple solutions.</p>
      </header>

      <form className="add-card" onSubmit={e => {
        e.preventDefault();
        addItem();
      }}>
        <h2>Add product</h2>

        <input
          value={item}
          onChange={e => setItem(e.target.value)}
          placeholder="What do you need?"
          list="product-history"
          required
        />

        <datalist id="product-history">
          {history.map(name => (
            <option key={name} value={name} />
          ))}
        </datalist>

        <div className="field-row">
          <input
            value={amount}
            onChange={e => setAmount(e.target.value)}
            placeholder="Amount"
          />

          <select
            value={store}
            onChange={e => setStore(e.target.value)}
          >
            <option value="">Any store</option>
            <option value="HEB">HEB</option>
            <option value="Sams">Sam's</option>
          </select>
        </div>

        <input
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder="Note (optional)"
        />

        <button className="add-button" type="submit">
          + Add product
        </button>
      </form>

      <section className="shopping-list">
        <div className="list-header">
          <h2>Shopping list</h2>
          <span>
            {items.filter(item => !item.checked).length} remaining
          </span>
        </div>

        <ul>
          {items.map(item => (
            <li
              key={item.id}
              className={`product ${item.checked ? 'checked' : ''}`}
            >
              <label className="product-content">
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => toggleItem(item)}
                />

                <div className="product-details">
                  <strong>{item.name}</strong>

                  {item.amount && (
                    <span className="amount">{item.amount}</span>
                  )}

                  {item.note && (
                    <small>{item.note}</small>
                  )}

                  {item.store && (
                    <span className="store">
                      {item.store === 'Sams' ? "Sam's" : item.store}
                    </span>
                  )}
                </div>
              </label>

              <button
                className="delete-button"
                onClick={() => deleteItem(item.id)}
                aria-label={`Delete ${item.name}`}
              >
                ×
              </button>
            </li>
          ))}
        </ul>

        {items.length === 0 && (
          <p className="empty-list">Your shopping list is empty.</p>
        )}
      </section>

      <footer>RatList · RatiLabs</footer>
    </main>
  );
}

export default App;
