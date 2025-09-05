import { UserRole } from "../entities/enum/user-role.enum";
import type { IUser } from "../entities/IUser";
import { AdminStrategy } from "./admin.strategy";
import { EditorStrategy } from "./editor.strategy";
import type { IPermissionStrategy } from "./permission.strategy";
import { ViewerStrategy } from "./viewer.strategy";

export class PermissionContext {
	private strategy: IPermissionStrategy;

	constructor(user: IUser) {
		switch (user.role) {
			case UserRole.ADMIN:
				this.strategy = new AdminStrategy();
				break;
			case UserRole.EDITOR:
				this.strategy = new EditorStrategy();
				break;
			case UserRole.VIEWER:
				this.strategy = new ViewerStrategy();
				break;
			default:
				this.strategy = new ViewerStrategy();
		}
	}

	canView() {
		return this.strategy.canView();
	}
	canCreate() {
		return this.strategy.canCreate();
	}
	canEdit() {
		return this.strategy.canEdit();
	}
	canDelete() {
		return this.strategy.canDelete();
	}
}
