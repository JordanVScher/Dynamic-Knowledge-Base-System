
import { createInMemoryDB} from "../utils/in-memory-db"
import { UserRepository } from "../../src/repositories/user.repository";
import { User } from "../../src/entities/User";
import { UserRole } from "../../src/entities/enum/user-role.enum";

describe("UserRepository", () => {
  let db: ReturnType<typeof createInMemoryDB>;
  let repo: UserRepository;

  beforeEach(() => {
    db = createInMemoryDB();
    repo = new UserRepository(db);
  });

  it("should find a user by id", () => {
    const user = new User({
      id: "1",
      name: "Alice",
      email: "alice@test.com",
      role: UserRole.ADMIN,
      createdAt: new Date(),
    });

    db.prepare(
      "INSERT INTO users (id, name, email, role, createdAt) VALUES (?, ?, ?, ?, ?)"
    ).run(user.id, user.name, user.email, user.role, user.createdAt.toISOString());

    const found = repo.findById("1");
    expect(found).not.toBeNull();
    expect(found?.name).toBe("Alice");
  });
});
