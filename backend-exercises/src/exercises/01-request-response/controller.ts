import { Router, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { User, Product } from "../../models";

const router = Router();

// ─── Almacén en memoria (simula persistencia) ───
const users: any[] = [];
const products: any[] = [];

// ❌ TODO: Los handlers usan `any` para body, query y params.
// Sin tipado, no hay autocompletado ni detección de errores.

// ❌ req.body es `any` — no sabemos qué campos tiene
router.post("/users", (req: Request, res: Response) => {
  const body: any = req.body;

  // ❌ Sin tipado, esto compila aunque "edad" no existe en User
  const newUser = {
    id: uuidv4(),
    nombre: body.nombre,
    email: body.email,
    password: body.password,
    rol: body.rol,
    activo: true,
    edad: body.edad, // ❌ "edad" no existe en User, pero TS no lo detecta
    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: null,
    version: 1,
  };

  users.push(newUser);
  res.status(201).json(newUser);
});

// ❌ req.query es `any` — no hay forma de saber qué parámetros esperar
router.get("/users", (req: Request, res: Response) => {
  const page: any = req.query.page;
  const limit: any = req.query.limit;
  const rol: any = req.query.rol;

  // ❌ Sin tipado, page podría ser un string[] o undefined
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);

  // ❌ Simulación — sin tipo de retorno explícito
  let filtered = users.filter((u: any) => u.deleted_at === null);
  if (rol) filtered = filtered.filter((u: any) => u.rol === rol);

  const start = (pageNum - 1) * limitNum;
  const paginated = filtered.slice(start, start + limitNum);

  res.json({
    data: paginated,
    total: filtered.length,
    page: pageNum,
    limit: limitNum,
  });
});

// ❌ req.params es `any` — el id podría no existir
router.get("/users/:id", (req: Request, res: Response): void => {
  const id: any = req.params.id;

  // ❌ Sin validación de tipo — id podría ser undefined
  const user: any = users.find((u: any) => u.id === id);

  if (!user) {
    res.status(404).json({ error: "No encontrado" });
    return;
  }

  res.json(user);
});

// ❌ TODO: req.params y req.body sin tipar
router.put("/users/:id", (req: Request, res: Response) => {
  const id: any = req.params.id;
  const body: any = req.body;

  const index = users.findIndex((u: any) => u.id === id);
  if (index === -1) {
    res.status(404).json({ error: "No encontrado" });
    return;
  }

  users[index] = {
    ...users[index],
    ...body,
    updated_at: new Date(),
    version: (users[index].version || 1) + 1,
  };

  res.json(users[index]);
});

// ❌ TODO: res.locals sin tipar — no sabemos qué dejó un middleware anterior
router.get("/profile", (req: Request, res: Response) => {
  // ❌ res.locals.user es `any` — podría no existir
  const currentUser: any = res.locals.user;

  res.json({ profile: currentUser });
});

// ─── Products con los mismos problemas ───
router.post("/products", (req: Request, res: Response) => {
  const body: any = req.body;

  const product: any = {
    id: uuidv4(),
    ...body,
    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: null,
    version: 1,
  };

  products.push(product);
  res.status(201).json(product);
});

router.get("/products", (req: Request, res: Response) => {
  const categoria: any = req.query.categoria;
  const minPrecio: any = req.query.minPrecio;
  const maxPrecio: any = req.query.maxPrecio;

  let filtered = products.filter((p: any) => p.deleted_at === null);
  if (categoria) filtered = filtered.filter((p: any) => p.categoria === categoria);
  if (minPrecio) filtered = filtered.filter((p: any) => p.precio >= parseFloat(minPrecio));
  if (maxPrecio) filtered = filtered.filter((p: any) => p.precio <= parseFloat(maxPrecio));

  res.json({ data: filtered });
});

export default router;
