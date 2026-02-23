import { Routes, Route, NavLink } from "react-router-dom";
import Home from "./pages/Home";

// ─── Ejercicios (incompletos / con errores intencionales) ───
import Ex01 from "./exercises/01-tipos-basicos/BasicTypes";
import Ex02 from "./exercises/02-interfaces-vs-types/InterfacesVsTypes";
import Ex03 from "./exercises/03-generics/GenericTable";
import Ex04 from "./exercises/04-enums/Enums";
import Ex05 from "./exercises/05-union-intersection/UnionIntersection";
import Ex06 from "./exercises/06-type-guards/TypeGuards";
import Ex07 from "./exercises/07-utility-types/UtilityForms";
import Ex08 from "./exercises/08-tipos-avanzados/AdvancedTypes";
import Ex09 from "./exercises/09-clases/Classes";
import Ex10 from "./exercises/10-decoradores/Decorators";
import Ex11 from "./exercises/11-overloads/Overloads";
import Ex12 from "./exercises/12-api-integration/ApiIntegration";

// ─── Soluciones (completamente tipadas) ───
/*import Sol01 from "./solutions/01-tipos-basicos/BasicTypes";
import Sol02 from "./solutions/02-interfaces-vs-types/InterfacesVsTypes";
import Sol03 from "./solutions/03-generics/GenericTable";
import Sol04 from "./solutions/04-enums/Enums";
import Sol05 from "./solutions/05-union-intersection/UnionIntersection";
import Sol06 from "./solutions/06-type-guards/TypeGuards";
import Sol07 from "./solutions/07-utility-types/UtilityForms";
import Sol08 from "./solutions/08-tipos-avanzados/AdvancedTypes";
import Sol09 from "./solutions/09-clases/Classes";
import Sol10 from "./solutions/10-decoradores/Decorators";
import Sol11 from "./solutions/11-overloads/Overloads";
import Sol12 from "./solutions/12-api-integration/ApiIntegration";
*/

const topics = [
  { num: "01", slug: "basics", label: "Tipos Básicos" },
  { num: "02", slug: "interfaces", label: "Interfaces vs Types" },
  { num: "03", slug: "generics", label: "Generics" },
  { num: "04", slug: "enums", label: "Enums" },
  { num: "05", slug: "unions", label: "Union & Intersection" },
  { num: "06", slug: "guards", label: "Type Guards" },
  { num: "07", slug: "utility", label: "Utility Types" },
  { num: "08", slug: "advanced", label: "Tipos Avanzados" },
  { num: "09", slug: "classes", label: "Clases Avanzadas" },
  { num: "10", slug: "decorators", label: "Decoradores" },
  { num: "11", slug: "overloads", label: "Overloads & as const" },
  { num: "12", slug: "api", label: "API Integration" },
];

function App() {
  return (
    <div className="app-layout">
      {/* ─── Sidebar ─── */}
      <nav className="sidebar">
        <h1>TypeScript Lab</h1>
        <p className="subtitle">React + Vite · 12 Ejercicios</p>

        <div className="nav-section">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Inicio
          </NavLink>
        </div>

        {topics.map((t) => (
          <div className="nav-section" key={t.slug}>
            <h3>{t.num} · {t.label}</h3>
            <NavLink to={`/${t.slug}/exercise`} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              Ejercicio<span className="nav-badge exercise">ejercicio</span>
            </NavLink>
            {/* <NavLink to={`/${t.slug}/solution`} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              Solución<span className="nav-badge resolved">solución</span>
            </NavLink> */}
          </div>
        ))}
      </nav>

      {/* ─── Contenido principal ─── */}
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/basics/exercise" element={<Ex01 />} />
          {/* <Route path="/basics/solution" element={<Sol01 />} /> */}
          <Route path="/interfaces/exercise" element={<Ex02 />} />
          {/* <Route path="/interfaces/solution" element={<Sol02 />} /> */}
          <Route path="/generics/exercise" element={<Ex03 />} />
          {/* <Route path="/generics/solution" element={<Sol03 />} /> */}
          <Route path="/enums/exercise" element={<Ex04 />} />
          {/* <Route path="/enums/solution" element={<Sol04 />} /> */}
          <Route path="/unions/exercise" element={<Ex05 />} />
          {/* <Route path="/unions/solution" element={<Sol05 />} /> */}
          <Route path="/guards/exercise" element={<Ex06 />} />
          {/* <Route path="/guards/solution" element={<Sol06 />} /> */}
          <Route path="/utility/exercise" element={<Ex07 />} />
          {/* <Route path="/utility/solution" element={<Sol07 />} /> */}
          <Route path="/advanced/exercise" element={<Ex08 />} />
          {/* <Route path="/advanced/solution" element={<Sol08 />} /> */}
          <Route path="/classes/exercise" element={<Ex09 />} />
          {/* <Route path="/classes/solution" element={<Sol09 />} /> */}
          <Route path="/decorators/exercise" element={<Ex10 />} />
          {/* <Route path="/decorators/solution" element={<Sol10 />} /> */}
          <Route path="/overloads/exercise" element={<Ex11 />} />
          {/* <Route path="/overloads/solution" element={<Sol11 />} /> */}
          <Route path="/api/exercise" element={<Ex12 />} />
          {/* <Route path="/api/solution" element={<Sol12 />} /> */}
        </Routes>
      </main>
    </div>
  );
}

export default App;
