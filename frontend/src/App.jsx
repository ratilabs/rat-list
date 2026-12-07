import { useState } from 'react';

function App() {
    const [item, setItem] = useState('');
    const [items, setItems] = useState([]);

    function addItem() {
        if (!item.trim()) return;

        setItems([...items, item.trim()]);
        setItem('');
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
                {items.map((name, index) => (
                    <li key={index}>{name}</li>
                ))}
            </ul>
        </main>
    );
}

export default App;
