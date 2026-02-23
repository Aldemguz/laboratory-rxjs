import { v4 as uuidv4 } from "uuid";

// ❌ TODO: Este repositorio no es genérico.
// Está duplicado para cada entidad sin reutilización.

// ❌ Repositorio de usuarios — todo `any`, sin constraint a BaseEntity
class UserRepository {
  private users: any[] = [];

  create(data: any): any {
    const user = {
      id: uuidv4(),
      ...data,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
      version: 1,
    };
    this.users.push(user);
    return user;
  }

  findById(id: any): any {
    return this.users.find((u) => u.id === id) || null;
  }

  findAll(): any[] {
    return this.users.filter((u) => u.deleted_at === null);
  }

  update(id: any, data: any): any {
    const index = this.users.findIndex((u) => u.id === id);
    if (index === -1) return null;

    this.users[index] = {
      ...this.users[index],
      ...data,
      updated_at: new Date(),
      version: this.users[index].version + 1,
    };
    return this.users[index];
  }

  // ❌ Hard delete — debería ser soft delete (deleted_at)
  delete(id: any): any {
    const index = this.users.findIndex((u) => u.id === id);
    if (index === -1) return false;
    this.users.splice(index, 1);
    return true;
  }
}

// ❌ Repositorio de productos — DUPLICADO, mismo código sin genéricos
class ProductRepository {
  private products: any[] = [];

  create(data: any): any {
    const product = {
      id: uuidv4(),
      ...data,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
      version: 1,
    };
    this.products.push(product);
    return product;
  }

  findById(id: any): any {
    return this.products.find((p) => p.id === id) || null;
  }

  findAll(): any[] {
    return this.products.filter((p) => p.deleted_at === null);
  }

  update(id: any, data: any): any {
    const index = this.products.findIndex((p) => p.id === id);
    if (index === -1) return null;

    this.products[index] = {
      ...this.products[index],
      ...data,
      updated_at: new Date(),
      version: this.products[index].version + 1,
    };
    return this.products[index];
  }

  delete(id: any): any {
    const index = this.products.findIndex((p) => p.id === id);
    if (index === -1) return false;
    this.products.splice(index, 1);
    return true;
  }
}

// ❌ Sin tipado — las operaciones no tienen seguridad de tipos
const userRepo = new UserRepository();
const productRepo = new ProductRepository();

// ❌ Estos objetos no cumplen con User/Product pero compilan
userRepo.create({ nombre: "Test", email: "test@test.com" }); // ❌ faltan campos
productRepo.create({ nombre: "Laptop" }); // ❌ faltan campos

export { UserRepository, ProductRepository, userRepo, productRepo };
