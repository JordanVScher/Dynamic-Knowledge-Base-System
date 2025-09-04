export interface IPermissionStrategy {
	canView(): boolean;
	canCreate(): boolean;
	canEdit(): boolean;
	canDelete(): boolean;
}
