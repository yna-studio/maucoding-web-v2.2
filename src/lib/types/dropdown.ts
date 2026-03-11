export interface DropdownItem {
	label: string;
	icon?: string;
	action?: () => Promise<void> | void;
}
