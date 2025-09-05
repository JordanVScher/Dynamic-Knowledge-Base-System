import type { IUser } from "../entities/IUser";

export interface IUserRepository {
	findById(id: string): IUser | null;
}
