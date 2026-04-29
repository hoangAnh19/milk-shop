import { useEffect, useState } from 'react'
import './App.css'
import productsData from './data/products'

// type Product = {
//   id: string
//   name: string
//   price: number
//   description?: string
// }

type CartItem = {
  id: string
  qty: number
}

function formatPrice(n: number) {
  return n.toLocaleString(undefined, { style: 'currency', currency: 'USD' })
}

function App() {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem('milk-shop-cart')
      return raw ? JSON.parse(raw) : []
    } catch {
      return []
    }
  })
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    localStorage.setItem('milk-shop-cart', JSON.stringify(cart))
  }, [cart])

  const addToCart = (id: string) => {
    setCart((c) => {
      const found = c.find((x) => x.id === id)
      if (found) return c.map((x) => (x.id === id ? { ...x, qty: x.qty + 1 } : x))
      return [...c, { id, qty: 1 }]
    })
    setMessage(null)
  }

  const changeQty = (id: string, qty: number) => {
    setCart((c) => c.map((x) => (x.id === id ? { ...x, qty: Math.max(0, qty) } : x)).filter(x => x.qty > 0))
  }

  const clearCart = () => setCart([])

  const total = cart.reduce((acc, cur) => {
    const p = productsData.find((x) => x.id === cur.id)
    return acc + (p ? p.price * cur.qty : 0)
  }, 0)

  const handleCheckout = () => {
    if (cart.length === 0) {
      setMessage('Your cart is empty — add some milk!')
      return
    }
    // Simulate order
    setMessage('Thank you — your order has been placed!')
    clearCart()
  }

  return (
    <div className="app-root">
      <header className="header">
        <h1>Milk Shop 🥛</h1>
        <p className="tag">Small, friendly shop — static demo</p>
      </header>

      <main className="main">
        <section className="products">
          {productsData.map((p) => (
            <article key={p.id} className="product-card">
              <div className="product-figure">{p.name.charAt(0)}</div>
              <div className="product-body">
                <h3>{p.name}</h3>
                <p className="muted">{p.description}</p>
                <div className="row">
                  <strong>{formatPrice(p.price)}</strong>
                  <button onClick={() => addToCart(p.id)}>Add to cart</button>
                </div>
              </div>
            </article>
          ))}
        </section>

        <aside className="cart">
          <h2>Cart</h2>
          {cart.length === 0 && <p className="muted">Cart is empty</p>}
          <ul>
            {cart.map((it) => {
              const p = productsData.find((x) => x.id === it.id)!
              return (
                <li key={it.id} className="cart-item">
                  <div>
                    {p.name} <span className="muted">{formatPrice(p.price)}</span>
                  </div>
                  <div className="cart-controls">
                    <button onClick={() => changeQty(it.id, it.qty - 1)}>-</button>
                    <span>{it.qty}</span>
                    <button onClick={() => changeQty(it.id, it.qty + 1)}>+</button>
                  </div>
                </li>
              )
            })}
          </ul>
          <div className="cart-total">
            <strong>Total:</strong> {formatPrice(total)}
          </div>
          <div className="cart-actions">
            <button className="primary" onClick={handleCheckout}>
              Checkout
            </button>
            <button onClick={clearCart}>Clear</button>
          </div>
          {message && <div className="message">{message}</div>}
        </aside>
      </main>
      <footer className="footer">
        <small>Deployable static site — push to GitHub or upload the /dist build to your host.</small>
      </footer>
    </div>
  )
}

export default App
