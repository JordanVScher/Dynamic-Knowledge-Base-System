import type { IPermissionStrategy } from "./permission.strategy";

export class AdminStrategy implements IPermissionStrategy {
	canView() {
		return true;
	}
	canCreate() {
		return true;
	}
	canEdit() {
		return true;
	}
	canDelete() {
		return true;
	}
}
