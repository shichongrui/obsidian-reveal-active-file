import { FileView, Plugin, TFile, View, WorkspaceLeaf, WorkspaceSidedock } from 'obsidian';
declare module "obsidian" {
	interface WorkspaceLeaf {
		containerEl: HTMLElement;
	}
}

// Internal, undocumented shape of the core file explorer view.
interface FileExplorerView extends View {
	fileItems?: Record<string, { selfEl?: HTMLElement }>;
}

export default class MyPlugin extends Plugin {
	private is_file_explorer_open_previously = false;
	private current_open_file_leaf: WorkspaceLeaf | null = null;

	private is_file_explorer_open()
	{
		const workspace = this.app.workspace;
		let is_open = false;
		workspace.iterateAllLeaves((leaf) => {
			if(leaf.getViewState().type !== "file-explorer")
			{
				return;
			}
			// A collapsed sidebar counts as closed: the core reveal command
			// would expand it, so leave it alone.
			const root = leaf.getRoot();
			if((root === workspace.leftSplit || root === workspace.rightSplit) && (root as WorkspaceSidedock).collapsed)
			{
				return;
			}
			if(window.getComputedStyle(leaf.containerEl, null).display !== "none")
			{
				is_open = true;
			}
		});
		return is_open;

	}

	// Scroll the file explorer so that the active file sits in the middle
	// instead of at the edge where the core reveal command leaves it.
	private center_active_file()
	{
		const file: TFile | null = this.app.workspace.getActiveFile();
		this.app.workspace.getLeavesOfType("file-explorer").forEach((leaf) => {
			const view = leaf.view as FileExplorerView;
			const item = file && view.fileItems ? view.fileItems[file.path] : undefined;
			const el = item?.selfEl
				?? leaf.containerEl.querySelector<HTMLElement>(".tree-item-self.is-active, .nav-file-title.is-active");
			el?.scrollIntoView({ block: "center", behavior: "smooth" });
		});
	}

	private async reveal()
	{
		(this.app as any).commands.executeCommandById('file-explorer:reveal-active-file');
		window.setTimeout(() => this.center_active_file(), 100);
		await this.wait_active_leaf_change();
		if(this.current_open_file_leaf)
		{
			this.app.workspace.setActiveLeaf(this.current_open_file_leaf, { focus: true });
		}
	}

	private is_file(leaf: WorkspaceLeaf) 
	{
		// This code does not verify whether it represents all files.
		return (leaf.view as FileView).allowNoFile === false;
	}

	private is_file_explorer(leaf: WorkspaceLeaf) 
	{
		return leaf.getViewState().type === "file-explorer";
	}

	onload() {
		this.is_file_explorer_open_previously = this.is_file_explorer_open();

		this.registerEvent(this.app.workspace.on('file-open', (file) => {
			if(!file) {
				return;
			}

			const is_file_explorer_open_now = this.is_file_explorer_open();
			if(is_file_explorer_open_now)
			{
				this.reveal();
			}
		}));

		this.registerEvent(this.app.workspace.on('active-leaf-change', (leaf) => {
			if(!leaf) {
				return;
			}

			this.resolve_wait_active_leaf_change()
			const is_file_explorer_open_now = this.is_file_explorer_open();
			if(this.is_file_explorer(leaf))
			{
				if(is_file_explorer_open_now && ! this.is_file_explorer_open_previously)
				{
					this.reveal();
				}
			}
			this.is_file_explorer_open_previously = is_file_explorer_open_now;

			if(this.is_file(leaf)) 
			{
				this.current_open_file_leaf = leaf;
			}
		}));
	}

	// for waiting active-leaf-change event 
	private active_leaf_change_queue: (()=>void)[] = []
	private wait_active_leaf_change() {
		return new Promise<void>((resolve) => {
			this.active_leaf_change_queue.push(resolve);
			// Do not wait forever if no active-leaf-change event follows.
			window.setTimeout(resolve, 1000);
		});
	}
	private resolve_wait_active_leaf_change() {
		this.active_leaf_change_queue.shift()?.();
	}
}
