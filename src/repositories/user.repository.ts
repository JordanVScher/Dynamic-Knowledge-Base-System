import type { SQLiteConnection } from "../config/db/sqllite-connection";
import type { IUser } from "../entities/IUser";
import { User } from "../entities/User";
import type { IUserRepository } from "./iuser.repository";

export class UserRepository implements IUserRepository {
	constructor(private readonly db: SQLiteConnection) {}

	findById(id: string): IUser | null {
		const row = this.db
			.prepare(
				`SELECT id, name, email, role, createdAt FROM users WHERE id = ?`,
			)
			.get(id) as IUser;

		if (!row) return null;

		return new User({
			id: row.id,
			name: row.name,
			email: row.email,
			role: row.role,
			createdAt: new Date(row.createdAt),
		});
	}
}
