import { ProductList } from './components/ProductList';
import './App.css';

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <div className="container">
          <h1>🛍️ Products Store</h1>
          <p>Browse our collection of quality products</p>
        </div>
      </header>

      <main className="app-main">
        <div className="container">
          <ProductList />
        </div>
      </main>

      <footer className="app-footer">
        <div className="container">
          <p>&copy; 2025 Products Store. All rights reserved.</p>
          <p className="footer-tech">
            Built with React + TypeScript • Node.js • PostgreSQL • Redis • Docker
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;

