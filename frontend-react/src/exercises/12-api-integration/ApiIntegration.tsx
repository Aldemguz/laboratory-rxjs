/**
 * ═══════════════════════════════════════════════════════════════════
 * EJERCICIO 12: API Integration — Tipado de Respuestas Fetch
 * ═══════════════════════════════════════════════════════════════════
 *
 * OBJETIVO: Tipar correctamente llamadas fetch al backend
 * usando interfaces genéricas y AsyncState<T>.
 *
 * INSTRUCCIONES:
 * - Reemplaza todos los `any` con tipos correctos
 * - Crea un hook genérico useApi<T>
 * - Tipa las respuestas de fetch con las interfaces del backend
 */
import { useState, useEffect } from "react";

// ❌ TODO: importar User, Product, AsyncState de "../../types"

function useUsers() {
  const [users, setUsers] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<any>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/users");
        const data = await res.json(); // ❌ Sin tipar
        setUsers(data);
      } catch (err) {
        setError(err); // ❌ Sin tipar
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);
  return { users, loading, error };
}

function useProducts() {
  const [products, setProducts] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<any>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/products");
        const data = await res.json();
        setProducts(data);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);
  return { products, loading, error };
}

function UserList() {
  const { users, loading, error } = useUsers();
  if (loading) return <div className="loading"><div className="spinner" />Cargando...</div>;
  if (error) return <div className="error-message">Error: {String(error)}</div>;

  return (
    <div className="card">
      <h3>Usuarios</h3>
      <div className="ts-error">❌ Los datos son `any` — sin autocompletado.</div>
      <table className="generic-table">
        <thead><tr><th>ID</th><th>Nombre</th><th>Email</th><th>Ciudad</th></tr></thead>
        <tbody>
          {users?.map((user: any) => (
            <tr key={user.id}><td>{user.id}</td><td>{user.nombre}</td><td>{user.email}</td><td>{user.ciudad}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ProductList() {
  const { products, loading, error } = useProducts();
  if (loading) return <div className="loading"><div className="spinner" />Cargando...</div>;
  if (error) return <div className="error-message">Error: {String(error)}</div>;

  return (
    <div className="card">
      <h3>Productos</h3>
      <table className="generic-table">
        <thead><tr><th>ID</th><th>Nombre</th><th>Precio</th><th>Categoría</th><th>Stock</th></tr></thead>
        <tbody>
          {products?.map((p: any) => (
            <tr key={p.id}><td>{p.id}</td><td>{p.nombre}</td><td>${p.precio?.toFixed(2)}</td><td>{p.categoria}</td><td>{p.stock}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ApiIntegrationExercise() {
  return (
    <div>
      <div className="page-header">
        <h2>12 · API Integration — Tipado de Fetch</h2>
        <p>Ejercicio: Tipa las llamadas fetch con <code>AsyncState&lt;T&gt;</code> y las interfaces del backend.</p>
        <span className="tag exercise">ejercicio</span>
        <span className="tag api">API Integration</span>
        <span className="tag api">fetch</span>
      </div>

      <div className="ts-error">
        ❌ Todo es `any`. Crea un hook genérico useApi&lt;T&gt; reutilizable.
      </div>

      <div className="code-hint">
{`// PISTA — Hook genérico:
function useApi<T>(url: string): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T>>({
    data: null, loading: true, error: null,
  });
  useEffect(() => {
    fetch(url)
      .then(res => res.json() as Promise<T>)
      .then(data => setState({ data, loading: false, error: null }))
      .catch(err => setState({ data: null, loading: false, error: err.message }));
  }, [url]);
  return state;
}
// Uso: const { data: users } = useApi<User[]>("/api/users");`}
      </div>

      <div className="compare-grid">
        <UserList />
        <ProductList />
      </div>
    </div>
  );
}
